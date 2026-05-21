const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/models/ticket');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Ticketing Web', () => {
  test('GET / should return 200', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
  });

  test('GET /tickets/new should return 200', async () => {
    const res = await request(app).get('/tickets/new');
    expect(res.statusCode).toBe(200);
  });

  test('POST /tickets should create a ticket and redirect', async () => {
    const res = await request(app)
      .post('/tickets')
      .send({
        bookingRef: 'CA-2026-001',
        passengerName: 'John Doe',
        email: 'john@contoso.com',
        flightNumber: 'CA-451',
        subject: 'Lost baggage',
        description: 'My baggage was lost on flight CA-451',
        category: 'Baggage',
        priority: 'High'
      });
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe('/');
  });

  test('GET /tickets/1 should return the created ticket', async () => {
    const res = await request(app).get('/tickets/1');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('Lost baggage');
  });

  test('GET /tickets/999 should redirect for non-existent ticket', async () => {
    const res = await request(app).get('/tickets/999');
    expect(res.statusCode).toBe(302);
  });
});
