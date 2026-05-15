/** Formateadores de utilidad */

export function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const FORMAT_LABELS = {
  elimination: 'Eliminación Directa',
  roundrobin: 'Liga',
  groups: 'Grupos + Llaves',
};

export const FORMAT_ICONS = {
  elimination: '🏆',
  roundrobin: '🔄',
  groups: '🌐',
};

export const STATUS_LABELS = {
  pending: 'Pendiente',
  finished: 'Finalizado',
  live: 'En curso',
};

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'finished': return 'badge--success';
    case 'pending': return 'badge--neutral';
    case 'live': return 'badge--danger';
    default: return 'badge--neutral';
  }
}

export function generateTeamColor(index) {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
    '#BB8FCE', '#85C1E9', '#82E0AA', '#F0B27A',
    '#AED6F1', '#A9DFBF', '#FAD7A0', '#D2B4DE',
    '#00C853', '#FFD700', '#FF4444', '#00B0FF',
  ];
  return colors[index % colors.length];
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
