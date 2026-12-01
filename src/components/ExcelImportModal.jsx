import React, { useState } from 'react';
import { X, FileSpreadsheet, Upload, Download, CheckCircle2 } from 'lucide-react';

export function ExcelImportModal({
  isOpen,
  title,
  entityLabel,
  columnsHint,
  parseFile,
  onDownloadTemplate,
  onConfirmImport,
  onClose,
}) {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [mode, setMode] = useState('upsert');
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);

  if (!isOpen) return null;

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setFileName(file.name);
    try {
      const parsed = await parseFile(file);
      if (!parsed || parsed.length === 0) {
        setError('File Excel không có dòng dữ liệu nào.');
        setRows([]);
        return;
      }
      setRows(parsed);
    } catch (err) {
      setError(`Không thể đọc file Excel: ${err.message}`);
      setRows([]);
    }
  }

  async function handleImport() {
    if (rows.length === 0) return;
    setImporting(true);
    setError('');
    try {
      await onConfirmImport(rows, mode);
      setRows([]);
      setFileName('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setImporting(false);
    }
  }

  const previewCols = rows.length > 0 ? Object.keys(rows[0]).slice(0, 7) : [];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 85,
        background: 'rgba(2, 6, 17, 0.85)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        className="sys-window sys-reveal"
        style={{ width: '100%', maxWidth: '820px', maxHeight: '92vh', overflowY: 'auto' }}
      >
        <div className="sys-window-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileSpreadsheet size={18} color="#22d3ee" />
            <span className="font-orbitron sys-title-glow" style={{ fontSize: '0.92rem', fontWeight: 700 }}>
              {title}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="sys-btn sys-btn-ghost"
            style={{ padding: '5px 8px' }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '20px', display: 'grid', gap: '16px' }}>
          <div
            style={{
              padding: '12px 16px',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              background: 'rgba(10, 26, 56, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '0.84rem', color: '#bae6fd' }}>
              <div style={{ fontWeight: 700, color: '#67e8f9', marginBottom: 4 }}>
                Hỗ trợ file .xlsx, .xls, .csv
              </div>
              <div style={{ fontSize: '0.78rem', color: '#7dd3fc' }}>
                Các cột hỗ trợ: <span className="font-mono-tech">{columnsHint}</span>
              </div>
            </div>
            <button type="button" className="sys-btn sys-btn-gold" onClick={onDownloadTemplate}>
              <Download size={15} /> Tải file Excel mẫu
            </button>
          </div>

          <label
            style={{
              border: '2px dashed rgba(0, 217, 255, 0.45)',
              background: 'rgba(2, 10, 24, 0.7)',
              padding: '26px',
              textAlign: 'center',
              cursor: 'pointer',
              display: 'grid',
              gap: '8px',
              justifyItems: 'center',
            }}
          >
            <Upload size={28} color="#22d3ee" />
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#e0f7ff' }}>
              {fileName ? `Đã chọn: ${fileName}` : `Nhấn để chọn file Excel ${entityLabel}`}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#7dd3fc' }}>
              Hệ thống sẽ tự động nhận diện tên cột tiếng Việt hoặc tiếng Anh
            </div>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </label>

          {error && (
            <div
              style={{
                padding: '10px 14px',
                border: '1px solid rgba(239, 68, 68, 0.6)',
                background: 'rgba(127, 29, 29, 0.35)',
                color: '#fecaca',
                fontSize: '0.88rem',
              }}
            >
              [ ! ] {error}
            </div>
          )}

          {rows.length > 0 && (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#34d399', fontWeight: 700 }}>
                  <CheckCircle2 size={16} /> Tìm thấy {rows.length} dòng dữ liệu
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.84rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={mode === 'upsert'}
                      onChange={() => setMode('upsert')}
                      style={{ accentColor: '#00d9ff' }}
                    />
                    Cập nhật / Thêm mới (Upsert)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#fca5a5' }}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={mode === 'replace'}
                      onChange={() => setMode('replace')}
                      style={{ accentColor: '#ef4444' }}
                    />
                    Thay thế toàn bộ danh sách cũ
                  </label>
                </div>
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid rgba(56, 189, 248, 0.25)', maxHeight: '260px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                  <thead>
                    <tr style={{ background: 'rgba(0, 217, 255, 0.12)', textAlign: 'left' }}>
                      <th style={{ padding: '8px 10px', borderBottom: '1px solid rgba(56,189,248,0.25)' }}>#</th>
                      {previewCols.map((col) => (
                        <th
                          key={col}
                          style={{
                            padding: '8px 10px',
                            borderBottom: '1px solid rgba(56,189,248,0.25)',
                            textTransform: 'uppercase',
                            color: '#67e8f9',
                          }}
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 25).map((r, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(56, 189, 248, 0.1)' }}>
                        <td style={{ padding: '7px 10px', color: '#64748b' }}>{idx + 1}</td>
                        {previewCols.map((col) => (
                          <td key={col} style={{ padding: '7px 10px', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {String(r[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 25 && (
                  <div style={{ padding: '8px 12px', fontSize: '0.76rem', color: '#7dd3fc' }}>
                    ... và {rows.length - 25} dòng nữa
                  </div>
                )}
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button type="button" className="sys-btn sys-btn-ghost" onClick={onClose}>
              Đóng
            </button>
            <button
              type="button"
              className="sys-btn sys-btn-primary"
              disabled={rows.length === 0 || importing}
              onClick={handleImport}
            >
              <Upload size={16} />
              {importing ? 'Đang nhập dữ liệu...' : `Xác nhận Import (${rows.length})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
