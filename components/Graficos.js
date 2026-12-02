'use client';
import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

const verde = '#178545';
const verdeClaro = 'rgba(23,133,69,.16)';
const azul = '#2563eb';

function useGrafico(criar, dependencias) {
  const ref = useRef(null);
  useEffect(() => {
    Chart.defaults.font.family = 'Inter, sans-serif';
    Chart.defaults.color = '#64748b';
    const grafico = new Chart(ref.current, criar());
    return () => grafico.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencias);
  return ref;
}

const nomes = (lista) => lista.map((i) => i.nome);
const totais = (lista) => lista.map((i) => i.total);

export function GraficoMes({ dados }) {
  const ref = useGrafico(() => ({
    type: 'line',
    data: { labels: nomes(dados), datasets: [{ label: 'Páginas', data: totais(dados), borderColor: verde, backgroundColor: verdeClaro, fill: true, tension: 0.35, pointRadius: 4 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: '#edf1f4' } }, x: { grid: { display: false } } } },
  }), [JSON.stringify(dados)]);
  return <canvas ref={ref} />;
}

export function GraficoCurso({ dados }) {
  const ref = useGrafico(() => ({
    type: 'doughnut',
    data: { labels: nomes(dados), datasets: [{ data: totais(dados), backgroundColor: ['#178545', '#4caf72', '#2563eb', '#f59e0b', '#7c3aed', '#0891b2', '#e11d48', '#64748b'], borderWidth: 0 }] },
    options: { maintainAspectRatio: false, cutout: '66%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } } },
  }), [JSON.stringify(dados)]);
  return <canvas ref={ref} />;
}

export function GraficoBarras({ dados, cor = 'verde' }) {
  const ref = useGrafico(() => ({
    type: 'bar',
    data: { labels: nomes(dados), datasets: [{ data: totais(dados), backgroundColor: cor === 'azul' ? azul : verde, borderRadius: 7 }] },
    options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, grid: { color: '#edf1f4' } }, y: { grid: { display: false } } } },
  }), [JSON.stringify(dados), cor]);
  return <canvas ref={ref} />;
}
