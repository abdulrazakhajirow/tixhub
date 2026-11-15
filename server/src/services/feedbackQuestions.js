// Feedback questions (5-point Likert scale: 1 = strongly disagree ... 5 = strongly agree).
// Shared by the API (validation) and the report script.
const QUESTIONS = [
  { id: 'findEvent', text: 'It was easy to find an event and compare tickets.' },
  { id: 'buy', text: 'Buying a ticket (checkout) was easy and clear.' },
  { id: 'sell', text: 'Listing a ticket for sale was easy.' },
  { id: 'priceSuggestion', text: 'The suggested price helped me choose a fair price.' },
  { id: 'trustScore', text: 'The seller Trust Score helps me decide which seller to trust.' },
  { id: 'demand', text: 'The demand indicator (Low / Medium / High) is useful.' },
  { id: 'safety', text: 'I would feel safer buying resale tickets on TixHub than on social media.' },
  { id: 'design', text: 'The design looks professional and is easy to read.' },
  { id: 'speed', text: 'Pages loaded quickly and worked without errors.' },
  { id: 'wouldUse', text: 'I would use TixHub to buy or sell tickets.' },
];

const TASKS = ['Browse events', 'Create an account', 'Buy a ticket', 'Sell a ticket', 'Rate a seller', 'Use Settings / Profile'];
const ROLES = ['Student', 'Working', 'Football / event fan', 'Other'];

module.exports = { QUESTIONS, TASKS, ROLES };
