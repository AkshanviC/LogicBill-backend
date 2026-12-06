import {
  getAllAddressesController,
  createAddressController,
  updateAddressController,
  deleteAddressController,

} from "../controllers/addressController.js";
import express from "express";

const router = express.Router();

router.post("/create", createAddressController);
router.get("/all", getAllAddressesController);
router.put("/:id", updateAddressController);
router.delete("/:id", deleteAddressController);

export default router;
