import mongoose from 'mongoose'
import CV from '../models/CV.model.js'

const memoryCVStore = new Map()

const isMongoConnected = () => mongoose.connection.readyState === 1

const generateId = () => {
  return 'cv_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

const ALLOWED_CV_FIELDS = [
  'title',
  'personalDetails',
  'experience',
  'projects',
  'academics',
  'certifications',
  'languages',
  'customSection',
  'hiddenSections',
  'sectionOrder',
  'targetJD',
  'showQR',
  'template',
  'colorTheme',
  'font',
  'isPublic',
]

const pickAllowedCVFields = body => {
  const clean = {}
  if (!body || typeof body !== 'object') return clean
  for (const key of ALLOWED_CV_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      clean[key] = body[key]
    }
  }
  return clean
}

// GET /api/cvs/public/:id — Public share view
export const getPublicCVById = async (req, res) => {
  try {
    const { id } = req.params

    if (isMongoConnected() && mongoose.Types.ObjectId.isValid(id)) {
      const cv = await CV.findById(id)
      if (cv) {
        if (cv.isPublic === false) {
          return res.status(404).json({ success: false, message: 'CV is private' })
        }
        return res.json({ success: true, data: cv })
      }
    }

    const cv = memoryCVStore.get(id)
    if (!cv || cv.isPublic === false) {
      return res.status(404).json({ success: false, message: 'CV not found' })
    }
    return res.json({ success: true, data: cv })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// GET /api/cvs — All CVs belonging to the authenticated user
export const getAllCVs = async (req, res) => {
  try {
    const uid = req.user.uid

    if (isMongoConnected()) {
      const cvs = await CV.find({ uid }).sort({ updatedAt: -1 })
      return res.json({ success: true, data: cvs })
    }

    const userCVs = Array.from(memoryCVStore.values())
      .filter(item => item.uid === uid)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

    res.json({ success: true, data: userCVs })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// GET /api/cvs/:id — Single CV owned by the authenticated user
export const getCVById = async (req, res) => {
  try {
    const uid = req.user.uid
    const { id } = req.params

    if (isMongoConnected() && mongoose.Types.ObjectId.isValid(id)) {
      const cv = await CV.findOne({ _id: id, uid })
      if (cv) return res.json({ success: true, data: cv })
    }

    const cv = memoryCVStore.get(id)
    if (!cv || cv.uid !== uid) {
      return res.status(404).json({ success: false, message: 'CV not found' })
    }
    res.json({ success: true, data: cv })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// POST /api/cvs — Create a new CV
export const createCV = async (req, res) => {
  try {
    const uid = req.user.uid
    const safeBody = pickAllowedCVFields(req.body)
    const cvData = { ...safeBody, uid }

    if (isMongoConnected()) {
      const newCV = await CV.create(cvData)
      return res.status(201).json({ success: true, data: newCV })
    }

    const id = generateId()
    const memoryRecord = {
      ...cvData,
      _id: id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    memoryCVStore.set(id, memoryRecord)
    res.status(201).json({ success: true, data: memoryRecord })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// PUT /api/cvs/:id — Update an existing CV owned by the user
export const updateCV = async (req, res) => {
  try {
    const uid = req.user.uid
    const { id } = req.params
    const safeUpdate = pickAllowedCVFields(req.body)

    if (isMongoConnected() && mongoose.Types.ObjectId.isValid(id)) {
      const updated = await CV.findOneAndUpdate(
        { _id: id, uid },
        safeUpdate,
        { new: true, runValidators: true }
      )
      if (!updated) {
        return res.status(404).json({ success: false, message: 'CV not found' })
      }
      return res.json({ success: true, data: updated })
    }

    const existing = memoryCVStore.get(id)
    if (!existing || existing.uid !== uid) {
      return res.status(404).json({ success: false, message: 'CV not found' })
    }

    const updated = {
      ...existing,
      ...safeUpdate,
      uid,
      updatedAt: new Date().toISOString(),
    }
    memoryCVStore.set(id, updated)
    res.json({ success: true, data: updated })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// DELETE /api/cvs/:id — Delete a CV owned by the user
export const deleteCV = async (req, res) => {
  try {
    const uid = req.user.uid
    const { id } = req.params

    if (isMongoConnected() && mongoose.Types.ObjectId.isValid(id)) {
      const deleted = await CV.findOneAndDelete({ _id: id, uid })
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'CV not found' })
      }
      return res.json({ success: true, message: 'CV deleted successfully' })
    }

    const existing = memoryCVStore.get(id)
    if (!existing || existing.uid !== uid) {
      return res.status(404).json({ success: false, message: 'CV not found' })
    }

    memoryCVStore.delete(id)
    res.json({ success: true, message: 'CV deleted successfully' })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}
