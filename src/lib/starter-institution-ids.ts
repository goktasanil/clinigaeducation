// Institution identities only, checked against https://api.openalex.org/institutions/{id}
// by school name, country, city and university web domain. Do not infer courses
// from OpenAlex research topics or treat a shared domain as a school identifier.
export const starterIds = new Map([
  ["official:uniroma1.it", "I861853513"],
  ["official:unibo.it", "I9360294"],
  ["official:polimi.it", "I93860229"],
  ["official:tu.berlin", "I4577782"],
  ["official:tum.de", "I62916508"],
  ["official:ucl.ac.uk", "I45129253"],
  ["official:uva.nl", "I887064364"],
  ["official:metu.edu.tr", "I201799495"],
  ["official:itu.edu.tr", "I48912391"],
  ["official:utoronto.ca", "I185261750"],
  ["official:mit.edu", "I63966007"],
  ["official:sydney.edu.au", "I129604602"],
]);
