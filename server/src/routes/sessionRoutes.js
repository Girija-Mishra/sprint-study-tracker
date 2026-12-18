const express = require('express')
const {
  getSessions,
  createSession,
  updateSession,
  deleteSession,
} = require('../controllers/sessionController')

const router = express.Router()

router.get('/', getSessions)
router.post('/', createSession)
router.put('/:id', updateSession)
router.delete('/:id', deleteSession)

module.exports = router
