import {
  fetchAllInvoices,
  fetchInvoiceById,
  createNewInvoice,
  deleteInvoiceById,
  createNewInvoiceRows,
  generateInvoicePDF,
  updateInvoiceWithRows,
  fetchInvoiceWithRelations
} from "../services/invoiceServices.js";
import {
  generateInvoice,
  generatePrabhaInvoicePDF,
} from "../services/invoiceGeneration.js";
import sequelize from "../utils/db.js";
import { createBill } from "../services/billsServices.js";

// Clients that use the PRABHA tax-invoice template
const PRABHA_CLIENT_IDS = [6, 7];

/**
 * GET /invoices
 * Fetch all invoices with optional pagination
 */
export const getInvoices = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      driverId,
      trailerId,
      clientId,
      from,
      to,
      addressId,
    } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    if (isNaN(pageNum) || pageNum < 1) {
      return res.status(400).json({ message: "Invalid page number" });
    }
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return res
        .status(400)
        .json({ message: "Limit must be between 1 and 100" });
    }

    const invoices = await fetchAllInvoices({
      page: pageNum,
      limit: limitNum,
      invoiceFilters: {
        driverId,
        trailerId,
        clientId,
        from: from ? new Date(from) : undefined,
        to: to ? new Date(to) : undefined,
        addressId: addressId ? parseInt(addressId) : undefined,
      },
    });
    return res.status(200).json(invoices);
  } catch (error) {
    console.error("getInvoices error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * GET /invoices/:id
 * Fetch a single invoice by ID
 */
export const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ message: "Invalid invoice ID" });
    }

    const invoice = await fetchInvoiceById(parseInt(id));

    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    return res.status(200).json(invoice);
  } catch (error) {
    console.error("getInvoiceById error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createInvoice = async (req, res) => {
  try {
    const { invoices, invoiceRows } = req.body;

    if (!invoices || !Array.isArray(invoiceRows) || invoiceRows.length === 0) {
      return res
        .status(400)
        .json({ message: "invoices and invoiceRows are required" });
    }
    if (!invoices.templateId || isNaN(parseInt(invoices.templateId))) {
      return res
        .status(400)
        .json({ message: "templateId must be a valid template ID" });
    }

    let formattedDate;
    if (!invoices.date) {
      formattedDate = new Date().toISOString().split("T")[0];
    } else {
      const [day, month, year] = invoices.date.split("-");
      formattedDate = `${year}-${month}-${day}`;
    }

    const invoice = await sequelize.transaction(async (t) => {
      const created = await createNewInvoice(
        { ...invoices, date: formattedDate, createdBy: req.user.id },
        { transaction: t },
      );
      const rowInput = invoiceRows.map(({ id, ...data }) => ({
        ...data,
        invoiceId: created.id,
      }));
      await createNewInvoiceRows(rowInput, { transaction: t });
      return created;
    });

    return res.status(201).json(invoice);
  } catch (error) {
    console.error("createInvoice error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
/**
 * PUT /invoices/:id
 * Update an existing invoice by ID
 */
// export const updateInvoice = async (req, res) => {
//   try {
//     const { id } = req.params;

//     if (!id || isNaN(parseInt(id))) {
//       return res.status(400).json({ message: "Invalid invoice ID" });
//     }

//     const {
//       templateDetails,
//       createdBy,
//       templateId,
//       fromAddress,
//       toAddress,
//       trailerNo,
//       lrNo,
//       invoiceNo,
//       docNo,
//       shipmentNo,
//       others,
//       weigth,
//       trailers,
//       rate,
//       amount,
//       prorate,
//       loadingCharge,
//       cgst,
//       sgst,
//     } = req.body;

//     // Optional field type validations (only validate if provided)
//     if (createdBy !== undefined && isNaN(parseInt(createdBy))) {
//       return res
//         .status(400)
//         .json({ message: "createdBy must be a valid user ID" });
//     }
//     if (templateId !== undefined && isNaN(parseInt(templateId))) {
//       return res
//         .status(400)
//         .json({ message: "templateId must be a valid template ID" });
//     }

//     const updatedInvoice = await updateInvoiceById(parseInt(id), {
//       templateDetails,
//       createdBy,
//       templateId,
//       fromAddress,
//       toAddress,
//       trailerNo,
//       lrNo,
//       invoiceNo,
//       docNo,
//       shipmentNo,
//       others,
//       weigth,
//       trailers,
//       rate,
//       amount,
//       prorate,
//       loadingCharge,
//       cgst,
//       sgst,
//     });

//     if (!updatedInvoice) {
//       return res.status(404).json({ message: "Invoice not found" });
//     }

//     return res.status(200).json(updatedInvoice);
//   } catch (error) {
//     console.error("updateInvoice error:", error);
//     return res.status(500).json({ message: "Internal server error" });
//   }
// };

/**
 * DELETE /invoices/:id
 * Delete an invoice by ID
 */
export const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ message: "Invalid invoice ID" });
    }

    const deleted = await deleteInvoiceById(parseInt(id));

    if (!deleted) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    return res.status(200).json({ message: "Invoice deleted successfully" });
  } catch (error) {
    console.error("deleteInvoice error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const generateInvoiceController = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ message: "Invalid invoice ID" });
    }

    // req.body.clientId may arrive as a string ("6"), so compare as a number
    const clientId = Number(req.body.clientId);

    // Reuses the invoice's existing bill if it already has one
    await createBill([parseInt(id)], req.user.id);

    let pdfBuffer;
    if (PRABHA_CLIENT_IDS.includes(clientId)) {
      pdfBuffer = await generatePrabhaInvoicePDF(parseInt(id));
    } else {
      pdfBuffer = await generateInvoicePDF(parseInt(id));
    }

    if (!pdfBuffer) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    res.contentType("application/pdf");
    res.send(pdfBuffer);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("generateInvoice error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const generateInvoiceList = async (req, res) => {
  try {
    const { invoiceIds } = req.body;

    // Reuses the bill if these exact invoices are already billed together
    await createBill(invoiceIds, req.user.id);

    const pdfBuffer = await generateInvoice(invoiceIds);

    if (!pdfBuffer) {
      return res
        .status(404)
        .json({ message: "No invoices found for the provided IDs" });
    }
    res.contentType("application/pdf");
    res.send(pdfBuffer);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("generateInvoiceList error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// fields an edit may change (createdBy, billId and templateId are never taken from the client)
const INVOICE_UPDATE_FIELDS = [
  "transportFirmId", "sac", "date", "billNo", "pono", "vendorCode", "gstno", "pan",
  "trailerId", "driverId", "diesel", "driverBeta", "advance", "clientId",
  "ewayBillNo", "addressId", "others",
];
const INVOICE_ID_FIELDS = ["transportFirmId", "trailerId", "driverId", "clientId", "addressId"];

// accepts YYYY-MM-DD (date input) or DD-MM-YYYY (create form)
const parseDate = (value) => {
  const s = String(value).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return null;
};

export const updateInvoice = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid invoice ID" });

    const { invoices = {}, invoiceRows } = req.body ?? {};
    if (typeof invoices !== "object" || invoices === null) {
      return res.status(400).json({ message: "invoices must be an object" });
    }
    if (invoiceRows !== undefined && (!Array.isArray(invoiceRows) || invoiceRows.length === 0)) {
      return res.status(400).json({ message: "invoiceRows must be a non-empty array" });
    }

    const headerData = {};
    for (const f of INVOICE_UPDATE_FIELDS) {
      if (invoices[f] !== undefined) headerData[f] = invoices[f] === "" ? null : invoices[f];
    }

    for (const f of INVOICE_ID_FIELDS) {
      if (headerData[f] != null) {
        const n = parseInt(headerData[f]);
        if (isNaN(n)) return res.status(400).json({ message: `${f} must be a valid ID` });
        headerData[f] = n;
      }
    }

    if (headerData.date !== undefined) {
      const d = parseDate(headerData.date);
      if (!d) return res.status(400).json({ message: "date must be YYYY-MM-DD or DD-MM-YYYY" });
      headerData.date = d;
    }

    if (headerData.clientId != null) {
      headerData.templateId = PRABHA_CLIENT_IDS.includes(headerData.clientId) ? 2 : 1;
    }

    const updated = await updateInvoiceWithRows(id, headerData, invoiceRows);
    if (!updated) return res.status(404).json({ message: "Invoice not found" });

    return res.status(200).json(await fetchInvoiceWithRelations(id));
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({ message: "Driver, trailer, client or address does not exist" });
    }
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({ message: "Validation failed", errors: error.errors.map((e) => e.message) });
    }
    console.error("updateInvoice error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
