import React, { useEffect, useMemo, useRef, useState } from "react";

const MINERALI = [
  "BRIM", "CARNE MARCIA", "CORE", "QUARZO", "THERIUM", "REVIVAL",
  "REDSTONE", "LAPIS", "CARBONELLA", "CARBONE", "TIN", "RAME",
  "FERRO", "ORO", "SLIME", "PHANTOM", "BLAZE"
];

const defaultPrices = Object.fromEntries(
  MINERALI.map((m) => [m, { fuori: "", borgo: "" }])
);

const fmt = (n) =>
  isNaN(Number(n)) || n === "" ? "-" : Number(n).toLocaleString("it-IT");

const download = (filename, text) => {
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [entries, setEntries] = useLocalStorage("minerali.entries", []);
  const [prices, setPrices] = useLocalStorage("minerali.prices", defaultPrices);
  const [market, setMarket] = useLocalStorage("minerali.market", "fuori");

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mineral, setMineral] = useState(MINERALI[0]);
  const [qty, setQty] = useState(0);
  const [tab, setTab] = useState("add");

  const fileRef = useRef(null);

  const totals = useMemo(() => {
    const acc = Object.fromEntries(MINERALI.map((m) => [m, 0]));
    for (const e of entries) {
      if (acc[e.minerale] !== undefined) acc[e.minerale] += Number(e.qty) || 0;
    }
    return acc;
  }, [entries]);

  const grandTotalValue = useMemo(() => {
    return MINERALI.reduce((sum, m) => {
      const price = Number(market === "fuori" ? prices[m]?.fuori : prices[m]?.borgo) || 0;
      return sum + (totals[m] || 0) * price;
    }, 0);
  }, [totals, prices, market]);

  const addEntry = () => {
    if (!qty || Number(qty) === 0) return;
    setEntries((prev) => [
      { id: crypto.randomUUID(), data: date, minerale: mineral, qty: Number(qty) },
      ...prev,
    ]);
    setQty(0);
  };

  const deleteEntry = (id) => setEntries((prev) => prev.filter((e) => e.id !== id));

  const resetAll = () => {
    if (window.confirm("Sicuro di voler azzerare tutto?")) {
      setEntries([]);
      setPrices(defaultPrices);
    }
  };

  const exportAll = () => {
    const payload = { entries, prices, market };
    download(`minerali_db_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2));
  };

  const importAll = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.entries && data.prices) {
          setEntries(data.entries);
          setPrices(data.prices);
          setMarket(data.market || "fuori");
        } else alert("File non valido");
      } catch (e) {
        alert("Impossibile leggere il file");
      }
    };
    reader.readAsText(file);
  };

  const updatePrice = (minerale, campo, val) => {
    setPrices((old) => ({
      ...old,
      [minerale]: { ...old[minerale], [campo]: val }
    }));
  };

  // --- STYLES ---
  const styles = {
    container: {
      maxWidth: 900,
      margin: "20px auto",
      padding: 20,
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: "#f9fafb",
      borderRadius: 12,
      boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
    },
    header: {
      textAlign: "center",
      marginBottom: 20,
      color: "#2c3e50",
      fontWeight: "700",
      fontSize: "2rem",
      userSelect: "none",
    },
    btnGroup: {
      display: "flex",
      justifyContent: "center",
      gap: 12,
      marginBottom: 20,
      flexWrap: "wrap",
    },
    button: {
      padding: "10px 18px",
      fontSize: 16,
      borderRadius: 8,
      border: "none",
      cursor: "pointer",
      backgroundColor: "#3498db",
      color: "white",
      boxShadow: "0 2px 5px rgb(52 152 219 / 0.6)",
      transition: "background-color 0.3s ease",
    },
    buttonSecondary: {
      backgroundColor: "#95a5a6",
      boxShadow: "0 2px 5px rgb(149 165 166 / 0.6)",
    },
    buttonDanger: {
      backgroundColor: "#e74c3c",
      boxShadow: "0 2px 5px rgb(231 76 60 / 0.6)",
    },
    sectionTitle: {
      fontSize: "1.4rem",
      fontWeight: "600",
      color: "#34495e",
      marginBottom: 10,
      userSelect: "none",
    },
    input: {
      padding: 8,
      fontSize: 16,
      borderRadius: 6,
      border: "1px solid #ccc",
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
      transition: "border-color 0.3s ease",
    },
    inputFocused: {
      borderColor: "#3498db",
      boxShadow: "0 0 5px #3498db",
    },
    label: {
      display: "block",
      marginBottom: 6,
      fontWeight: "600",
      color: "#34495e",
      userSelect: "none",
    },
    select: {
      padding: 8,
      fontSize: 16,
      borderRadius: 6,
      border: "1px solid #ccc",
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
      cursor: "pointer",
      transition: "border-color 0.3s ease",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      backgroundColor: "white",
      borderRadius: 8,
      overflow: "hidden",
      boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    },
    th: {
      textAlign: "left",
      backgroundColor: "#3498db",
      color: "white",
      padding: "12px 15px",
      fontWeight: "700",
      userSelect: "none",
    },
    td: {
      padding: "12px 15px",
      borderBottom: "1px solid #e1e4e8",
      verticalAlign: "middle",
    },
    tabButtons: {
      display: "flex",
      justifyContent: "center",
      gap: 14,
      marginTop: 20,
      marginBottom: 20,
      flexWrap: "wrap",
    },
    tabButtonActive: {
      backgroundColor: "#2c3e50",
    },
    inputNumberSmall: {
      width: 90,
      padding: 6,
      fontSize: 14,
      borderRadius: 6,
      border: "1px solid #ccc",
      outline: "none",
      transition: "border-color 0.3s ease",
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>📦 Magazzino Minerali</h1>

      <div style={styles.btnGroup}>
        <button style={styles.button} onClick={exportAll}>⬇️ Esporta</button>
        <button style={styles.button} onClick={() => fileRef.current?.click()}>⬆️ Importa</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={(e) => e.target.files?.[0] && importAll(e.target.files[0])}
        />
        <button style={{ ...styles.button, ...styles.buttonDanger }} onClick={resetAll}>🔄 Reset</button>
      </div>

      <div style={{ marginBottom: 10, maxWidth: 200, marginLeft: "auto" }}>
        <label style={styles.label}>
          <strong>Mercato:</strong>
          <select
            style={styles.select}
            value={market}
            onChange={(e) => setMarket(e.target.value)}
          >
            <option value="fuori">Fuori</option>
            <option value="borgo">Borgo</option>
          </select>
        </label>
      </div>

      <h2 style={{ textAlign: "center", color: "#2c3e50", userSelect: "none" }}>
        💰 Valore Totale: {fmt(grandTotalValue)}
      </h2>

      <div style={styles.tabButtons}>
        <button
          style={{ 
            ...styles.button, 
            ...(tab === "add" ? styles.tabButtonActive : styles.buttonSecondary) 
          }}
          onClick={() => setTab("add")}
        >
          ➕ Aggiungi
        </button>
        <button
          style={{ 
            ...styles.button, 
            ...(tab === "inventory" ? styles.tabButtonActive : styles.buttonSecondary) 
          }}
          onClick={() => setTab("inventory")}
        >
          📊 Magazzino
        </button>
        <button
          style={{ 
            ...styles.button, 
            ...(tab === "entries" ? styles.tabButtonActive : styles.buttonSecondary) 
          }}
          onClick={() => setTab("entries")}
        >
          📁 Storico
        </button>
      </div>

      {tab === "add" && (
        <section>
          <h3 style={styles.sectionTitle}>Inserisci nuovi minerali</h3>
          <div style={{ display: "grid", gap: 16, maxWidth: 320 }}>
            <label style={styles.label}>
              Data:
              <input
                style={styles.input}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>

            <label style={styles.label}>
              Minerale:
              <select
                style={styles.select}
                value={mineral}
                onChange={(e) => setMineral(e.target.value)}
              >
                {MINERALI.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>

            <label style={styles.label}>
              Quantità:
              <input
                style={styles.input}
                type="number"
                min="0"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </label>

            <button
              style={styles.button}
              onClick={addEntry}
              disabled={!qty || qty <= 0}
            >
              Aggiungi al magazzino
            </button>
          </div>
        </section>
      )}

      {tab === "inventory" && (
        <section>
          <h3 style={styles.sectionTitle}>Inventario attuale</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Minerale</th>
                <th style={styles.th}>Quantità</th>
                <th style={styles.th}>Prezzo ({market === "fuori" ? "Fuori" : "Borgo"})</th>
                <th style={styles.th}>Valore Totale</th>
                <th style={styles.th}>Aggiorna Prezzi</th>
              </tr>
            </thead>
            <tbody>
              {MINERALI.map((m) => (
                <tr key={m}>
                  <td style={styles.td}>{m}</td>
                  <td style={styles.td}>{totals[m]}</td>
                  <td style={styles.td}>
                    {fmt(market === "fuori" ? prices[m]?.fuori : prices[m]?.borgo)}
                  </td>
                  <td style={styles.td}>
                    {fmt(totals[m] * (Number(market === "fuori" ? prices[m]?.fuori : prices[m]?.borgo) || 0))}
                  </td>
                  <td style={styles.td}>
                    <input
                      style={styles.inputNumberSmall}
                      type="number"
                      min="0"
                      value={market === "fuori" ? prices[m]?.fuori : prices[m]?.borgo}
                      onChange={(e) => updatePrice(m, market, e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === "entries" && (
        <section>
          <h3 style={styles.sectionTitle}>Storico inserimenti</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Data</th>
                <th style={styles.th}>Minerale</th>
                <th style={styles.th}>Quantità</th>
                <th style={styles.th}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {entries.length > 0 ? (
                entries.map(({ id, data, minerale, qty }) => (
                  <tr key={id}>
                    <td style={styles.td}>{data}</td>
                    <td style={styles.td}>{minerale}</td>
                    <td style={styles.td}>{qty}</td>
                    <td style={styles.td}>
                      <button
                        style={{ ...styles.button, ...styles.buttonDanger, padding: "6px 12px", fontSize: 14 }}
                        onClick={() => deleteEntry(id)}
                      >
                        Elimina
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ ...styles.td, textAlign: "center", color: "#888" }}>
                    Nessuna voce presente
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

