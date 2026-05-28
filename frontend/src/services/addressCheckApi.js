import axios from './axios';

// Backend POST /api/kyc/address-check/{applicationId}
//   reads `matchResult` from the body and stores the entire payload verbatim
//   on AddressCheck.addressJson. The Ops Maker reviews the supporting
//   documents and chooses the verdict — EXACT | PARTIAL | NO_MATCH — which
//   is sent here.
export const runAddressCheck = (applicationId, { matchResult, ...address }) => {
  const addressStr = [
    address.line1,
    address.city,
    address.state,
    address.pincode,
    address.country,
  ]
    .filter(Boolean)
    .join(', ');

  const payload = { addressStr, matchResult, ...address };
  return axios
    .post(`/api/kyc/address-check/${applicationId}`, payload)
    .then((r) => normalizeAddressCheck(r.data));
};

// Backend GET /api/kyc/address-check/{applicationId} returns a single
// AddressCheckResponseDTO (404 EntityNotFound when no record yet).
export const getAddressCheck = (applicationId) =>
  axios
    .get(`/api/kyc/address-check/${applicationId}`)
    .then((r) => normalizeAddressCheck(r.data))
    .catch((err) => {
      if (err?.response?.status === 404) return null;
      throw err;
    });

const normalizeAddressCheck = (dto) => {
  if (!dto) return null;
  let address = null;
  if (dto.addressJson) {
    try {
      address = JSON.parse(dto.addressJson);
    } catch {
      address = null;
    }
  }
  return {
    id: dto.addressCheckId,
    applicationId: dto.applicationId,
    addressJson: dto.addressJson,
    address,
    matchResult: dto.matchResult,
    checkedAt: dto.checkedDate,
  };
};
