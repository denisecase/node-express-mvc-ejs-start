/**
*  Developer controller
*  Handles requests related to developer resources.
*
* @author Denise Case <dcase@nwmissouri.edu>
*
*/
const express = require('express')
const api = express.Router()
const LOG = require('../utils/logger.js')
const Model = require('../models/developer.js')
const notfoundstring = 'Could not find developer with id='

// RESPOND WITH JSON DATA  --------------------------------------------

// GET all JSON
api.get('/findall', async (req, res) => {
  LOG.info(`Handling /findall ${req}`)
  const data = await Model.find({}).exec()
  return res.json(data)
})

// GET one JSON by ID
api.get('/findone/:id', async (req, res) => {
  LOG.info(`Handling /findone ${req}`)
  const id = parseInt(req.params.id, 10)
  const item = await Model.findById(id).exec()
  if (!item) {
    return res.status(404).json({ error: 'Record not found.' })
  }
  return res.json(item)
})

// RESPOND WITH VIEWS  --------------------------------------------

// GET /
api.get('/', async (req, res) => {
  LOG.info(`Handling GET / ${req}`)
  const data = await Model.find({}).exec()
  res.locals.developers = data
  return res.render('developer/index.ejs')
})

// GET create
api.get('/create', async (req, res) => {
  LOG.info(`Handling GET /create ${req}`)
  const data = await Model.find({}).exec()
  res.locals.developers = data
  res.locals.developer = new Model()
  return res.render('developer/create')
})

// GET /delete/:id
api.get('/delete/:id', async (req, res) => {
  LOG.info(`Handling GET /delete/:id ${req}`)
  const id = parseInt(req.params.id, 10)
  const item = await Model.findById(id).exec()
  if (!item) { return res.status(404).send(notfoundstring + id) }
  LOG.info(`RETURNING VIEW FOR ${JSON.stringify(item)}`)
  res.locals.developer = item
  return res.render('developer/delete.ejs')
})

// GET /details/:id
api.get('/details/:id', async (req, res) => {
  LOG.info(`Handling GET /details/:id ${req}`)
  const id = parseInt(req.params.id, 10)
  const item = await Model.findById(id).exec()
  if (!item) { return res.status(404).send(notfoundstring + id) }
  LOG.info(`RETURNING VIEW FOR ${JSON.stringify(item)}`)
  res.locals.developer = item
  return res.render('developer/details.ejs')
})

// GET one
api.get('/edit/:id', async (req, res) => {
  LOG.info(`Handling GET /edit/:id ${req}`)
  const id = parseInt(req.params.id, 10)
  const item = await Model.findById(id).exec()
  if (!item) { return res.status(404).send(notfoundstring + id) }
  LOG.info(`RETURNING VIEW FOR ${JSON.stringify(item)}`)
  res.locals.developer = item
  return res.render('developer/edit.ejs')
})

// HANDLE EXECUTE DATA MODIFICATION REQUESTS --------------------------------------------

// POST /save
api.post('/save', async (req, res) => {
  LOG.info(`Handling POST ${req}`)
  LOG.debug(JSON.stringify(req.body))
  const item = new Model()
  LOG.info(`NEW ID ${req.body._id}`)
  item._id = parseInt(req.body._id, 10)
  item.email = req.body.email
  item.given = req.body.given
  item.family = req.body.family
  item.street1 = req.body.street1
  item.street2 = req.body.street2
  item.city = req.body.city
  item.state = req.body.state
  item.zip = req.body.zip
  item.country = req.body.country
  item.url = req.body.url
  await item.save()
  LOG.info(`SAVING NEW item ${JSON.stringify(item)}`)
  return res.redirect('/developer')
})

// POST save with id
api.post('/save/:id', async (req, res) => {
  LOG.info(`Handling SAVE request ${req}`)
  const id = parseInt(req.params.id, 10)
  LOG.info(`Handling SAVING ID=${id}`)

  const original = await Model.findById(id).exec()
  if (!original) { return res.status(404).send(notfoundstring + id) }

  LOG.info(`ORIGINAL VALUES ${JSON.stringify(original)}`)
  LOG.info(`UPDATED VALUES: ${JSON.stringify(req.body)}`)

  const item = await Model.findByIdAndUpdate(id,
    { // use mongoose field update operator $set
      $set: {
        email: req.body.email,
        given: req.body.given,
        family: req.body.family,
        street1: req.body.street1,
        street2: req.body.street2,
        city: req.body.city,
        state: req.body.state,
        zip: req.body.zip,
        country: req.body.country,
        url: req.body.url
      }
    },
    { returnDocument: 'after', runValidators: true }
  ).exec()

  if (!item) { return res.status(404).send(notfoundstring + id) }
  LOG.info(`SAVING UPDATED item ${JSON.stringify(item)}`)
  return res.redirect('/developer')
})

// DELETE id (uses HTML5 form method POST)
api.post('/delete/:id', async (req, res) => {
  LOG.info(`Handling DELETE request ${req}`)
  const id = parseInt(req.params.id, 10)
  LOG.info(`Handling REMOVING ID=${id}`)
  const deleted = await Model.findByIdAndDelete(id).exec()
  if (!deleted) { return res.status(404).send(notfoundstring + id) }
  console.log(`Permanently deleted item ${JSON.stringify(deleted)}`)
  return res.redirect('/developer')
})

module.exports = api
