export const toJSONOptions = {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    if (ret._id !== undefined) {
      ret.id = ret._id.toString();
      delete ret._id;
    }
    delete ret.__v;
    return ret;
  },
};
