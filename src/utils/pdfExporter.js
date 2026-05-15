import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Resuelve el valor computado de una CSS custom property en un elemento.
 */
function resolveVar(el, varName, fallback) {
  const val = getComputedStyle(el).getPropertyValue(varName).trim();
  return val || fallback;
}

/**
 * Inyecta colores inline en un clon del elemento para que html2canvas
 * los capture correctamente (evita el bug de CSS vars en dark mode).
 */
function prepareCloneForCapture(original) {
  const clone = original.cloneNode(true);

  // Fondo y color de texto base del clon
  clone.style.backgroundColor = '#0a0e1a';
  clone.style.color = '#f1f5f9';

  // Forzar colores en todos los descendientes
  clone.querySelectorAll('*').forEach((node) => {
    const computed = getComputedStyle(node);
    const bg = computed.backgroundColor;
    const color = computed.color;

    // Evitar fondos transparentes que heredan blanco del canvas
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      node.style.backgroundColor = bg;
    } else {
      node.style.backgroundColor = 'transparent';
    }

    // Si el color de texto es blanco o muy claro, mantenerlo; si es negro heredado, forzar blanco
    if (color) {
      node.style.color = color;
    }
  });

  return clone;
}

/**
 * Exporta un elemento DOM como PDF.
 * @param {string} elementId - ID del elemento a exportar
 * @param {string} filename - Nombre del archivo PDF
 */
export async function exportElementToPDF(elementId, filename = 'championship') {
  const element = document.getElementById(elementId);
  if (!element) return;

  // Crear contenedor temporal fuera de pantalla
  const container = document.createElement('div');
  container.style.cssText = `
    position: fixed;
    top: -9999px;
    left: -9999px;
    width: ${element.scrollWidth}px;
    background: #0a0e1a;
    z-index: -1;
  `;

  const clone = prepareCloneForCapture(element);
  container.appendChild(clone);
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      backgroundColor: '#0a0e1a',
      scale: 2,
      useCORS: true,
      logging: false,
      width: element.scrollWidth,
      height: element.scrollHeight,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: [canvas.width / 2, canvas.height / 2],
    });

    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
    pdf.save(`${filename}.pdf`);
  } catch (err) {
    console.error('Error exportando PDF:', err);
  } finally {
    document.body.removeChild(container);
  }
}

/**
 * Exporta la tabla de posiciones como PDF con datos tabulares.
 */
export function exportStandingsToPDF(standings, teams, tournamentName) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();

  // Header
  pdf.setFillColor(10, 14, 26);
  pdf.rect(0, 0, pageWidth, 60, 'F');
  pdf.setTextColor(0, 200, 83);
  pdf.setFontSize(22);
  pdf.setFont('helvetica', 'bold');
  pdf.text('🏆 CHAMPIONSHIP MANAGER', 40, 35);
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(13);
  pdf.text(tournamentName.toUpperCase(), 40, 52);

  // Subtitle
  pdf.setFillColor(17, 24, 39);
  pdf.rect(0, 60, pageWidth, 30, 'F');
  pdf.setTextColor(148, 163, 184);
  pdf.setFontSize(11);
  pdf.text('TABLA DE POSICIONES', 40, 80);
  pdf.setFontSize(9);
  pdf.text(`Generado: ${new Date().toLocaleString('es-ES')}`, pageWidth - 40, 80, { align: 'right' });

  // Table headers
  const startY = 110;
  const cols = [
    { label: 'Pos', x: 40, w: 30 },
    { label: 'Equipo', x: 75, w: 130 },
    { label: 'PJ', x: 210, w: 30 },
    { label: 'PG', x: 245, w: 30 },
    { label: 'PE', x: 280, w: 30 },
    { label: 'PP', x: 315, w: 30 },
    { label: 'GF', x: 350, w: 30 },
    { label: 'GC', x: 385, w: 30 },
    { label: 'DG', x: 420, w: 35 },
    { label: 'PTS', x: 460, w: 40 },
  ];

  pdf.setFillColor(20, 28, 50);
  pdf.rect(30, startY - 15, pageWidth - 60, 20, 'F');
  pdf.setTextColor(148, 163, 184);
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'bold');
  cols.forEach((col) => pdf.text(col.label, col.x, startY - 2));

  // Rows
  pdf.setFont('helvetica', 'normal');
  standings.forEach((row, i) => {
    const y = startY + 20 + i * 22;
    const team = teams.find((t) => t.id === row.teamId);

    // TODAS las filas tienen fondo oscuro (alternando entre dos tonos)
    if (i % 2 === 0) {
      pdf.setFillColor(15, 22, 41);   // azul marino oscuro
    } else {
      pdf.setFillColor(20, 30, 55);   // azul marino ligeramente más claro
    }
    pdf.rect(30, y - 13, pageWidth - 60, 20, 'F');

    // Borde izquierdo de color para top 3
    if (i === 0) {
      pdf.setFillColor(255, 215, 0);  // oro
      pdf.rect(30, y - 13, 4, 20, 'F');
    } else if (i === 1) {
      pdf.setFillColor(192, 192, 192); // plata
      pdf.rect(30, y - 13, 4, 20, 'F');
    } else if (i === 2) {
      pdf.setFillColor(205, 127, 50);  // bronce
      pdf.rect(30, y - 13, 4, 20, 'F');
    }

    const dg = row.goalDiff >= 0 ? `+${row.goalDiff}` : `${row.goalDiff}`;

    // Texto principal en blanco claro
    pdf.setTextColor(230, 235, 245);
    pdf.setFontSize(10);

    pdf.text(`${i + 1}`, cols[0].x, y);
    pdf.text(team?.name || row.teamId, cols[1].x, y);
    pdf.text(`${row.played}`, cols[2].x, y);
    pdf.text(`${row.won}`, cols[3].x, y);
    pdf.text(`${row.drawn}`, cols[4].x, y);
    pdf.text(`${row.lost}`, cols[5].x, y);
    pdf.text(`${row.goalsFor}`, cols[6].x, y);
    pdf.text(`${row.goalsAgainst}`, cols[7].x, y);
    pdf.text(dg, cols[8].x, y);

    // Puntos en verde brillante y negrita
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 220, 90);
    pdf.text(`${row.points}`, cols[9].x, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(230, 235, 245);
  });


  pdf.save(`${tournamentName.replace(/\s+/g, '_')}_posiciones.pdf`);
}
