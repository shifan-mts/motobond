import { Enquiry } from '../models/Enquiry.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';

function mapEnquiry(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone || '',
    company: doc.company || '',
    message: doc.message,
    productInterest: doc.productInterest || '',
    createdAt: doc.createdAt,
  };
}

export async function createEnquiry(data) {
  const enquiry = await Enquiry.create(data);
  return mapEnquiry(enquiry.toObject());
}

export async function listEnquiries(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const total = await Enquiry.countDocuments({});
  const docs = await Enquiry.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
  return { items: docs.map(mapEnquiry), meta: buildMeta(page, limit, total) };
}
