import bcrypt from 'bcryptjs';
import { Schema, model, type Document } from 'mongoose';

export const USER_ROLES = ['coordinator', 'collaborator'] as const;
export const AVATAR_SKIN_TONES = ['fair', 'light', 'medium', 'dark'] as const;
export const AVATAR_HAIR_COLORS = ['blonde', 'brown', 'black', 'red'] as const;
export const AVATAR_HAIR_STYLES = ['short', 'long', 'curly', 'braids'] as const;
export const AVATAR_ACCESSORIES = ['none', 'glasses', 'earrings'] as const;
export const AVATAR_OUTFIT_COLORS = ['sunrise', 'teal', 'violet', 'slate'] as const;

export type UserRole = (typeof USER_ROLES)[number];
export type AvatarSkinTone = (typeof AVATAR_SKIN_TONES)[number];
export type AvatarHairColor = (typeof AVATAR_HAIR_COLORS)[number];
export type AvatarHairStyle = (typeof AVATAR_HAIR_STYLES)[number];
export type AvatarAccessory = (typeof AVATAR_ACCESSORIES)[number];
export type AvatarOutfitColor = (typeof AVATAR_OUTFIT_COLORS)[number];

export interface AvatarTraits {
  skinTone: AvatarSkinTone;
  hairColor: AvatarHairColor;
  hairStyle: AvatarHairStyle;
  accessory: AvatarAccessory;
  outfitColor: AvatarOutfitColor;
}

export interface IUser {
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  avatar?: AvatarTraits;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserDocument extends IUser, Document {
  comparePassword: (plain: string) => Promise<boolean>;
  avatar: AvatarTraits;
}

export const DEFAULT_AVATAR: AvatarTraits = {
  skinTone: 'medium',
  hairColor: 'brown',
  hairStyle: 'short',
  accessory: 'none',
  outfitColor: 'sunrise'
};

const userSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: USER_ROLES, required: true, default: 'collaborator' },
    passwordHash: { type: String, required: true },
    avatar: {
      skinTone: { type: String, enum: AVATAR_SKIN_TONES, default: DEFAULT_AVATAR.skinTone },
      hairColor: { type: String, enum: AVATAR_HAIR_COLORS, default: DEFAULT_AVATAR.hairColor },
      hairStyle: { type: String, enum: AVATAR_HAIR_STYLES, default: DEFAULT_AVATAR.hairStyle },
      accessory: { type: String, enum: AVATAR_ACCESSORIES, default: DEFAULT_AVATAR.accessory },
      outfitColor: { type: String, enum: AVATAR_OUTFIT_COLORS, default: DEFAULT_AVATAR.outfitColor }
    }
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

userSchema.pre('save', function ensureAvatarDefaults(next) {
  if (!this.avatar) {
    this.avatar = { ...DEFAULT_AVATAR };
  }
  next();
});

export const UserModel = model<IUserDocument>('User', userSchema);
