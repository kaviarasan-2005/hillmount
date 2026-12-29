const TeamMember = require('../models/TeamMember');
const Blog = require('../models/Blog');
const mongoose = require('mongoose');

const nameKey = (name) => String(name || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
const aliases = { ram: 'ramaswamysubbiah' };

async function listPeople() {
  const [members, authors] = await Promise.all([
    TeamMember.find().sort({ name: 1 }).lean(),
    Blog.distinct('author'),
  ]);
  const people = members.map((member) => ({ key: String(member._id), memberId: String(member._id), name: member.name, image: member.image || '', source: 'Team', role: member.role }));
  for (const author of authors) {
    if (!String(author || '').trim()) continue;
    const match = people.find((person) => nameKey(person.name) === (aliases[nameKey(author)] || nameKey(author)));
    if (people.some((person) => nameKey(person.name) === nameKey(author))) continue;
    people.push({ key: `author:${author}`, memberId: match?.memberId || '', name: author, image: match?.image || '', source: 'Blog author', role: match?.role || '' });
  }
  return people.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

async function resolvePerson({ memberId, name }) {
  if (memberId && mongoose.isValidObjectId(memberId)) {
    const member = await TeamMember.findById(memberId);
    if (member) return { name: member.name, memberId: member._id, image: member.image };
  }
  if (memberId) return null;
  if (name) return (await listPeople()).find((person) => nameKey(person.name) === nameKey(name)) || null;
  return null;
}

module.exports = { listPeople, resolvePerson, nameKey };
