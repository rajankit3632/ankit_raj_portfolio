import type { PortfolioPayload } from '../../../src/types/portfolio.ts';

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a clean, standards-compliant single-page PDF resume directly from
 * the live portfolio data whenever no custom uploaded PDF is stored.
 */
export function generatePortfolioResumePdf(portfolio: PortfolioPayload): Buffer {
  const { profile, education, experiences, projects, skills, certifications, achievements } =
    portfolio;

  const commands: string[] = [];
  let y = 760;

  const drawText = (
    text: string,
    x: number,
    size: number,
    bold = false,
    color: [number, number, number] = [0.06, 0.09, 0.16],
  ) => {
    if (y < 48) return;
    const font = bold ? '/F2' : '/F1';
    commands.push(
      `BT ${font} ${size} Tf ${color[0]} ${color[1]} ${color[2]} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`,
    );
  };

  const drawSectionHeader = (title: string) => {
    if (y < 70) return;
    y -= 10;
    drawText(title.toUpperCase(), 48, 9.5, true, [0.12, 0.23, 0.54]);
    y -= 5;
    commands.push(`0.86 0.89 0.94 RG 0.7 w 48 ${y} m 564 ${y} l S`);
    y -= 14;
  };

  // Header
  drawText(profile.name.toUpperCase(), 48, 18, true, [0.06, 0.09, 0.16]);
  y -= 16;
  drawText(profile.headline, 48, 10.5, false, [0.28, 0.33, 0.41]);
  y -= 13;

  const contactParts = [
    profile.email,
    profile.socialLinks.github,
    profile.socialLinks.linkedin && profile.socialLinks.linkedin !== 'https://www.linkedin.com'
      ? profile.socialLinks.linkedin
      : '',
  ].filter(Boolean);
  drawText(contactParts.join('  |  '), 48, 8.8, false, [0.35, 0.4, 0.49]);
  y -= 10;

  // Summary
  drawSectionHeader('Profile');
  for (const line of wrapText(profile.intro, 92)) {
    drawText(line, 48, 9.2, false, [0.15, 0.2, 0.28]);
    y -= 12.5;
  }

  // Education
  if (education.length > 0) {
    drawSectionHeader('Education');
    for (const edu of education) {
      drawText(`${edu.institution} — ${edu.degree} (${edu.department})`, 48, 9.5, true);
      y -= 12;
      drawText(edu.duration, 48, 8.5, false, [0.35, 0.4, 0.49]);
      y -= 13;
    }
  }

  // Projects
  if (projects.length > 0) {
    drawSectionHeader('Projects');
    for (const proj of projects.slice(0, 4)) {
      const links = [proj.liveUrl, proj.githubUrl].filter(Boolean).join('  |  ');
      drawText(proj.title, 48, 9.6, true);
      y -= 11.5;
      for (const line of wrapText(proj.shortDescription, 92)) {
        drawText(line, 48, 8.8, false, [0.2, 0.25, 0.33]);
        y -= 11.5;
      }
      if (links) {
        drawText(links, 48, 8.2, false, [0.12, 0.23, 0.54]);
        y -= 12;
      }
      y -= 2;
    }
  }

  // Experience & Leadership
  if (experiences.length > 0) {
    drawSectionHeader('Experience & Leadership');
    for (const exp of experiences.slice(0, 4)) {
      const dateStr = [exp.startDate, exp.current ? 'Present' : exp.endDate]
        .filter(Boolean)
        .join(' - ');
      const header = `${exp.role} — ${exp.organization}${dateStr ? ` (${dateStr})` : ''}`;
      drawText(header, 48, 9.3, true);
      y -= 11.5;
      for (const line of wrapText(exp.description, 92).slice(0, 2)) {
        drawText(line, 48, 8.6, false, [0.2, 0.25, 0.33]);
        y -= 11.5;
      }
      y -= 2;
    }
  }

  // Technical Skills
  if (skills.length > 0) {
    drawSectionHeader('Technical Skills');
    const grouped = new Map<string, string[]>();
    for (const skill of skills) {
      const arr = grouped.get(skill.category) || [];
      arr.push(skill.name);
      grouped.set(skill.category, arr);
    }
    for (const [category, items] of grouped.entries()) {
      const text = `${category}: ${items.join(', ')}`;
      for (const line of wrapText(text, 94)) {
        drawText(line, 48, 8.7, false, [0.15, 0.2, 0.28]);
        y -= 11.5;
      }
    }
  }

  // Certifications & Achievements
  const combinedHonors = [
    ...certifications.map((c) => `${c.title} — ${c.issuer}`),
    ...achievements.map((a) => `${a.title} — ${a.organization}`),
  ];
  if (combinedHonors.length > 0) {
    drawSectionHeader('Certifications & Achievements');
    for (const item of combinedHonors.slice(0, 5)) {
      drawText(`• ${item}`, 48, 8.7, false, [0.15, 0.2, 0.28]);
      y -= 11.5;
    }
  }

  const streamContent = commands.join('\n');
  const streamLength = Buffer.byteLength(streamContent, 'utf8');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamLength} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}
