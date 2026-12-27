/**
*  Order controller
*  Handles requests related to orders (see routes)
*
* @author Denise Case <dcase@nwmissouri.edu>
*
*/
const express = require('express')
const api = express.Router()
const LOG = require('../utils/logger.js')
const Model = require('../models/order.js')
const notfoundstring = 'order not found'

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

// GET to this controller base URI (the default)
api.get('/', async (req, res) => {
  LOG.info(`Handling GET / ${req}`)
  const data = await Model.find({}).exec()
  res.locals.orders = data
  return res.render('order/index.ejs')
})

// GET create
api.get('/create', async (req, res) => {
  LOG.info(`Handling GET /create ${req}`)
  const data = await Model.find({}).exec()
  res.locals.orders = data
  res.locals.order = new Model()
  return res.render('order/create')
})

// GET /delete/:id
api.get('/delete/:id', async (req, res) => {
  LOG.info(`Handling GET /delete/:id ${req}`)
  const id = parseInt(req.params.id, 10)
  const item = await Model.findById(id).exec()
  if (!item) { return res.status(404).send(notfoundstring) }
  LOG.info(`RETURNING VIEW FOR ${JSON.stringify(item)}`)
  res.locals.order = item
  return res.render('order/delete.ejs')
})

// GET /details/:id
api.get('/details/:id', async (req, res) => {
  LOG.info(`Handling GET /details/:id ${req}`)
  const id = parseInt(req.params.id, 10)
  const item = await Model.findById(id).exec()
  if (!item) { return res.status(404).send(notfoundstring) }
  LOG.info(`RETURNING VIEW FOR ${JSON.stringify(item)}`)
  res.locals.order = item
  return res.render('order/details.ejs')
})

// GET one
api.get('/edit/:id', async (req, res) => {
  LOG.info(`Handling GET /edit/:id ${req}`)
  const id = parseInt(req.params.id, 10)
  const item = await Model.findById(id).exec()
  if (!item) { return res.status(404).send(notfoundstring) }
  LOG.info(`RETURNING VIEW FOR ${JSON.stringify(item)}`)
  res.locals.order = item
  return res.render('order/edit.ejs')
})

// HANDLE EXECUTE DATA MODIFICATION REQUESTS --------------------------------------------

// POST new
api.post('/save', async (req, res) => {
  LOG.info(`Handling POST ${req}`)
  LOG.debug(JSON.stringify(req.body))
  const item = new Model()
  LOG.info(`NEW ID ${req.body._id}`)
  item._id = parseInt(req.body._id, 10)
  item.orderID = item._id
  item.email = req.body.email
  item.datePlaced = req.body.datePlaced
  item.dateShipped = req.body.dateShipped
  item.paymentType = req.body.paymentType || 'NA'
  item.paid = req.body.paid ?? false
  await item.save()
  LOG.info(`SAVING NEW Order ${JSON.stringify(item)}`)
  return res.redirect('/order')
})

// POST update with id
api.post('/save/:id', async (req, res) => {
  LOG.info(`Handling SAVE request ${req}`)
  const id = parseInt(req.params.id, 10)
  LOG.info(`Handling SAVING ID=${id}`)

  const original = await Model.findById(id).exec()
  if (!original) { return res.status(404).send(notfoundstring) }

  LOG.info(`ORIGINAL VALUES ${JSON.stringify(original)}`)
  LOG.info(`UPDATED VALUES: ${JSON.stringify(req.body)}`)

  const item = await Model.findByIdAndUpdate(id,
    { // use mongoose field update operator $set
      $set: {
        email: req.body.email,
        datePlaced: req.body.datePlaced,
        dateShipped: req.body.dateShipped,
        paymentType: req.body.paymentType,
        paid: req.body.paid
      }
    },
    { returnDocument: 'after', runValidators: true }
  ).exec()

  if (!item) { return res.status(404).send(notfoundstring) }
  LOG.info(`SAVING UPDATED order ${JSON.stringify(item)}`)
  return res.redirect('/order')
})

// DELETE id (uses HTML5 form method POST)
api.post('/delete/:id', async (req, res) => {
  LOG.info(`Handling DELETE request ${req}`)
  const id = parseInt(req.params.id, 10)
  LOG.info(`Handling REMOVING ID=${id}`)
  const deleted = await Model.findByIdAndDelete(id).exec()
  if (!deleted) { return res.status(404).send(notfoundstring) }
  console.log(`Permanently deleted item ${JSON.stringify(deleted)}`)
  return res.redirect('/order')
})

module.exports = api
