const getAuthorsList = (paper) => {
  const primary = paper?.authorName ? [paper.authorName] : [];
  const co = Array.isArray(paper?.coAuthors)
    ? paper.coAuthors.map((c) => c.name).filter(Boolean)
    : [];
  return [...primary, ...co];
};

export const generateApaCitation = (paper) => {
  if (!paper) return '';
  const year = paper.publicationDate ? new Date(paper.publicationDate).getFullYear() : new Date().getFullYear();
  const authors = getAuthorsList(paper).join(', ');
  const journal = paper.journalName || paper.journal?.name || 'Meridian Press & Research Institute';
  const volIssue = [paper.volume, paper.issue ? `(${paper.issue})` : ''].filter(Boolean).join('');
  const pages = paper.pageNumbers ? `, ${paper.pageNumbers}` : '';
  const doi = paper.doi ? ` https://doi.org/${paper.doi.replace(/^https?:\/\/doi\.org\//i, '')}` : '';
  return `${authors} (${year}). ${paper.title}. ${journal}${volIssue ? `, ${volIssue}` : ''}${pages}.${doi}`;
};

export const generateMlaCitation = (paper) => {
  if (!paper) return '';
  const year = paper.publicationDate ? new Date(paper.publicationDate).getFullYear() : new Date().getFullYear();
  const authors = getAuthorsList(paper).join(', ');
  const journal = paper.journalName || paper.journal?.name || 'Meridian Press & Research Institute';
  const vol = paper.volume ? `, ${paper.volume}` : '';
  const issue = paper.issue ? `, ${paper.issue}` : '';
  const pages = paper.pageNumbers ? `, pp. ${paper.pageNumbers}` : '';
  return `${authors}. "${paper.title}." ${journal}${vol}${issue}, ${year}${pages}.`;
};

export const generateChicagoCitation = (paper) => {
  if (!paper) return '';
  const year = paper.publicationDate ? new Date(paper.publicationDate).getFullYear() : new Date().getFullYear();
  const authors = getAuthorsList(paper).join(', ');
  const journal = paper.journalName || paper.journal?.name || 'Meridian Press & Research Institute';
  const vol = paper.volume || '';
  const issue = paper.issue ? `, no. ${paper.issue}` : '';
  const pages = paper.pageNumbers ? `: ${paper.pageNumbers}` : '';
  return `${authors}. "${paper.title}." ${journal} ${vol}${issue} (${year})${pages}.`;
};

export const generateBibTex = (paper) => {
  if (!paper) return '';
  const year = paper.publicationDate ? new Date(paper.publicationDate).getFullYear() : new Date().getFullYear();
  const firstAuthor = (paper.authorName || 'author').split(' ').pop().toLowerCase().replace(/[^a-z]/g, '');
  const key = `${firstAuthor}${year}${(paper.slug || 'paper').split('-')[0]}`;
  const authors = getAuthorsList(paper).join(' and ');
  const journal = paper.journalName || paper.journal?.name || 'Meridian Press & Research Institute';
  const lines = [
    `@article{${key},`,
    `  title = {${paper.title}},`,
    `  author = {${authors}},`,
    `  journal = {${journal}},`,
    `  year = {${year}},`,
  ];
  if (paper.volume) lines.push(`  volume = {${paper.volume}},`);
  if (paper.issue) lines.push(`  number = {${paper.issue}},`);
  if (paper.pageNumbers) lines.push(`  pages = {${paper.pageNumbers}},`);
  if (paper.doi) lines.push(`  doi = {${paper.doi}},`);
  if (paper.issn) lines.push(`  issn = {${paper.issn}},`);
  lines.push('}');
  return lines.join('\n');
};

export const generateRis = (paper) => {
  if (!paper) return '';
  const year = paper.publicationDate ? new Date(paper.publicationDate).getFullYear() : new Date().getFullYear();
  const authors = getAuthorsList(paper);
  const journal = paper.journalName || paper.journal?.name || 'Meridian Press & Research Institute';
  const lines = [
    'TY  - JOUR',
    `TI  - ${paper.title}`,
    ...authors.map((a) => `AU  - ${a}`),
    `JO  - ${journal}`,
    `PY  - ${year}`,
  ];
  if (paper.volume) lines.push(`VL  - ${paper.volume}`);
  if (paper.issue) lines.push(`IS  - ${paper.issue}`);
  if (paper.pageNumbers) lines.push(`SP  - ${paper.pageNumbers}`);
  if (paper.doi) lines.push(`DO  - ${paper.doi}`);
  if (paper.issn) lines.push(`SN  - ${paper.issn}`);
  if (Array.isArray(paper.keywords)) {
    paper.keywords.forEach((kw) => lines.push(`KW  - ${kw}`));
  }
  lines.push('ER  - ');
  return lines.join('\n');
};

export const downloadTextFile = (content, filename, mimeType = 'text/plain;charset=utf-8') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
