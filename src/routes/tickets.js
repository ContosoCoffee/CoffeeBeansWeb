const express = require('express');
const router = express.Router();
const _ = require('lodash');
const moment = require('moment');
const { marked } = require('marked');
const { Ticket } = require('../models/ticket');

// Home - List all tickets
router.get('/', async (req, res) => {
  try {
    const tickets = await Ticket.findAll({ order: [['createdAt', 'DESC']] });
    const ticketData = tickets.map(t => {
      const plain = t.get({ plain: true });
      plain.timeAgo = moment(plain.createdAt).fromNow();
      return plain;
    });
    res.render('index', { tickets: ticketData });
  } catch (err) {
    req.flash('error', 'Failed to load tickets');
    res.render('index', { tickets: [] });
  }
});

// Create ticket form
router.get('/tickets/new', (req, res) => {
  res.render('create');
});

// Create ticket
router.post('/tickets', async (req, res) => {
  try {
    const data = _.pick(req.body, [
      'bookingRef', 'passengerName', 'email',
      'flightNumber', 'subject', 'description',
      'category', 'priority'
    ]);
    await Ticket.create(data);
    req.flash('success', 'Ticket created successfully');
    res.redirect('/');
  } catch (err) {
    req.flash('error', 'Failed to create ticket');
    res.redirect('/tickets/new');
  }
});

// View ticket detail
router.get('/tickets/:id', async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) {
      req.flash('error', 'Ticket not found');
      return res.redirect('/');
    }
    const plain = ticket.get({ plain: true });
    plain.timeAgo = moment(plain.createdAt).fromNow();
    plain.descriptionHtml = marked(plain.description || '');
    res.render('detail', { ticket: plain });
  } catch (err) {
    req.flash('error', 'Failed to load ticket');
    res.redirect('/');
  }
});

// Update ticket status
router.put('/tickets/:id', async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) {
      req.flash('error', 'Ticket not found');
      return res.redirect('/');
    }
    await ticket.update({ status: req.body.status });
    req.flash('success', 'Ticket updated');
    res.redirect(`/tickets/${req.params.id}`);
  } catch (err) {
    req.flash('error', 'Failed to update ticket');
    res.redirect('/');
  }
});

// Delete ticket
router.delete('/tickets/:id', async (req, res) => {
  try {
    await Ticket.destroy({ where: { id: req.params.id } });
    req.flash('success', 'Ticket deleted');
    res.redirect('/');
  } catch (err) {
    req.flash('error', 'Failed to delete ticket');
    res.redirect('/');
  }
});

module.exports = router;
