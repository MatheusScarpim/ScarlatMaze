import bcrypt from 'bcryptjs';
import { Schema, model, type Document } from 'mongoose';

export const USER_ROLES = ['coordinator', 'collaborator'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface IUser {
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserDocument extends IUser, Document {
  comparePassword: (plain: string) => Promise<boolean>;
}

const userSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: USER_ROLES, required: true, default: 'collaborator' },
    passwordHash: { type: String, required: true }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function comparePassword(plain: string) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.virtual('password').set(function setPassword(this: IUserDocument, value: string) {
  this.passwordHash = bcrypt.hashSync(value, 10);
});

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    return ret;
  }
});

export const UserModel = model<IUserDocument>('User', userSchema);
