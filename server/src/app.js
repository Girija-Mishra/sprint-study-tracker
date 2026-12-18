const express = require('express')
const cors = require('cors')
const sessionRoutes = require('./routes/sessionRoutes')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/sessions', sessionRoutes)

app.get('/api/health', (request, response) => {
  response.json({
    success: true,
    message: 'Study Sprint Tracker API is running',
  })
})

module.exports = app