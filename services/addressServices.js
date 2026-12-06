import { Address } from "../associations/associations.js";

export const createAddress = async (addressData) => {
  try {
    const address = await Address.create(addressData);
    return address;
  } catch (error) {
    throw error;
  }
};

export const getAllAddresses = async ({ clientId }) => {
  try {
    let whereClause = {};
    if (clientId) {
      whereClause.clientId = clientId;
    }
    const addresses = await Address.findAll({ where: whereClause });
    return addresses;
  } catch (error) {
    throw error;
  }
};

 /* Update an address by ID. Only fields that exist on the Address model
 * (so any columns you add to the model are picked up automatically) and
 * are not protected can be changed. Soft-deleted addresses are treated as
 * not found.
 * @param {number} id
 * @param {Object} data - Partial address fields
 * @returns {Object|null} - Updated address, or null if not found
 */
export const updateAddressById = async (id, data) => {
  const address = await Address.findByPk(id);

  if (!address || address.isActive === false) return null;

  const modelFields = Object.keys(Address.getAttributes());
  const updates = {};
  for (const field of modelFields) {
    if (PROTECTED_FIELDS.includes(field)) continue;
    if (data[field] !== undefined) updates[field] = data[field];
  }

  if (Object.keys(updates).length === 0) {
    const error = new Error("No valid fields provided to update");
    error.status = 400;
    throw error;
  }

  await address.update(updates);
  return address;
};

/**
 * Soft delete an address by ID (sets isActive to false, row is kept)
 * @param {number} id
 * @returns {boolean} - true if deactivated, false if not found / already deleted
 */
export const deleteAddressById = async (id) => {
  const address = await Address.findByPk(id);

  if (!address || address.isActive === false) return false;

  await address.update({ isActive: false });
  return true;
};