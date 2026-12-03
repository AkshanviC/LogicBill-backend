import sequelize from "../utils/db.js";
import pkg from "sequelize";
const {DataTypes}=pkg;
const InvoiceRows = sequelize.define("invoicerows", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  fromAddress: {
    type: DataTypes.STRING,
  },
  toAddress: {
    type: DataTypes.STRING,
  },
  trailerNo: {
    type: DataTypes.STRING,
  },
  lrNo: {
    type: DataTypes.STRING,
  },
  invoiceNo: {
    type: DataTypes.STRING,
  },
  docNo: {
    type: DataTypes.STRING,
  },
  shipmentNo: {
    type: DataTypes.STRING,
  },
  others: {
    type: DataTypes.STRING,
  },
  weight: {
    type: DataTypes.INTEGER,
  },
  trailers: {
    type: DataTypes.INTEGER,
  },
  rate: {
    type: DataTypes.INTEGER,
  },
  amount: {
    type: DataTypes.INTEGER,
  },
  prorate: {
    type: DataTypes.INTEGER,
  },
  loadingCharge: {
    type: DataTypes.INTEGER,
  },
  cgst: {
    type: DataTypes.INTEGER,
  },
  sgst: {
    type: DataTypes.INTEGER,
  },
  fromToId: {
    type: DataTypes.INTEGER,
  },
  hsn: {
    type: DataTypes.STRING,
  },
  uom: {
    type: DataTypes.STRING,
  },
  noOfLoads: {
    type: DataTypes.INTEGER,
  },
  discount: {
    type: DataTypes.INTEGER,
  },
  cgstRate: {
    type: DataTypes.FLOAT,
  },
  sgstRate: {
    type: DataTypes.FLOAT,
  },
  productDescription: {
    type: DataTypes.STRING,
  },
});

export default InvoiceRows;
