import { createAddress, getAllAddresses, deleteAddressById, updateAddressById } from "../services/addressServices.js";

export const createAddressController = async (req, res) => {
  try {
    const addressData = req.body;
    const address = await createAddress(addressData);
    res.status(201).json(address);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

export const getAllAddressesController = async (req, res) => {
  try {
    const { clientId } = req.query;
    const addresses = await getAllAddresses({ clientId });
    res.status(200).json(addresses);
  } catch (error) {
    console.log("Error fetching addresses:", error);
    res.status(error.status || 500).json({ error: error.message });
  }
};

export const updateAddressController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ message: "Invalid address ID" });
    }

    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ message: "Request body is required" });
    }

    if (
      req.body.clientId !== undefined &&
      req.body.clientId !== null &&
      isNaN(parseInt(req.body.clientId))
    ) {
      return res
        .status(400)
        .json({ message: "clientId must be a valid client ID" });
    }

    const updated = await updateAddressById(parseInt(id), req.body);

    if (!updated) {
      return res.status(404).json({ message: "Address not found" });
    }

    return res.status(200).json(updated);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    if (error.name === "SequelizeForeignKeyConstraintError") {
      return res.status(400).json({ message: "clientId does not exist" });
    }
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        message: "Validation failed",
        errors: error.errors.map((e) => e.message),
      });
    }
    console.error("updateAddress error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * DELETE /addresses/:id
 * Soft delete an address (marks it inactive, data is kept)
 */
export const deleteAddressController = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ message: "Invalid address ID" });
    }

    const deleted = await deleteAddressById(parseInt(id));

    if (!deleted) {
      return res.status(404).json({ message: "Address not found" });
    }

    return res.status(200).json({ message: "Address deleted successfully" });
  } catch (error) {
    console.error("deleteAddress error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};