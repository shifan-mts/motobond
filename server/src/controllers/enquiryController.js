import * as enquiryService from '../services/enquiryService.js';

export async function create(req, res) {
  const enquiry = await enquiryService.createEnquiry(req.body);
  res.status(201).json({ success: true, data: enquiry });
}

export async function list(req, res) {
  const { items, meta } = await enquiryService.listEnquiries(req.query);
  res.json({ success: true, data: items, meta });
}
