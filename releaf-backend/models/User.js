import mongoose from 'mongoose'
import bcrypt   from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name:                 { type: String,  required: true },
  email:                { type: String,  required: true, unique: true, lowercase: true },
  password:             { type: String,  required: true },
  isAdmin:              { type: Boolean, default: false },
  phone:                { type: String,  default: '' },
  address:              { type: String,  default: '' },
  city:                 { type: String,  default: '' },
  pincode:              { type: String,  default: '' },
  gender:               { type: String,  default: '' },
  dob:                  { type: String,  default: '' },
  resetPasswordToken:   { type: String },
  resetPasswordExpires: { type: Date },
}, { timestamps: true })

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  if (this.password.startsWith('$2b$') || this.password.startsWith('$2a$')) return
  this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password)
}

const User = mongoose.model('User', userSchema)
export default User
