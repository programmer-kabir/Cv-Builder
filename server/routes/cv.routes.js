import express from 'express'
import {
  getAllCVs,
  getCVById,
  getPublicCVById,
  createCV,
  updateCV,
  deleteCV,
} from '../controllers/cv.controller.js'
import verifyToken from '../middleware/auth.middleware.js'

const router = express.Router()

// Public route — যে কেউ share link দেখতে পারবে (টোকেন লাগবে না)
router.get('/public/:id', getPublicCVById)

// নিচের সব route-এ auth middleware — token ছাড়া access নেই
router.use(verifyToken)

router.get('/', getAllCVs)        // user-এর সব CV
router.get('/:id', getCVById)     // একটি নির্দিষ্ট CV
router.post('/', createCV)        // নতুন CV তৈরি
router.put('/:id', updateCV)      // CV আপডেট
router.delete('/:id', deleteCV)   // CV ডিলিট

export default router
