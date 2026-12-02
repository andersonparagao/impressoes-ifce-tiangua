import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contarPaginas } from '../lib/pdf.js';

// PDF mínimo com dicionário /Encrypt no trailer (como os PDFs protegidos por senha).
const protegido = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >> endobj
4 0 obj << /Filter /Standard /V 1 /R 2 /O (xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx) /U (xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx) /P -4 >> endobj
trailer << /Root 1 0 R /Size 5 /Encrypt 4 0 R >>
%%EOF`;

test('PDF protegido por senha é recusado', async () => {
  await assert.rejects(contarPaginas(new TextEncoder().encode(protegido)), /protegidos por senha/);
});
