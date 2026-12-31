import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, ChartNoAxesCombined, BrainCircuit, Database, Bot, Menu,
  Leaf, Activity, Utensils, CloudSun, Users, Send, Sparkles, CircleHelp,
  CheckCircle2, AlertCircle, ChevronRight, ArrowUpRight, Clock3, ShieldCheck,
  X, PanelLeftClose, MessageSquareText, FileText, Gauge, CalendarDays
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { api } from './services/api';

const nav = [
  ['Overview', LayoutDashboard],
  ['Analytics', ChartNoAxesCombined],
  ['Prediction', BrainCircuit],
  ['AI Assistant', Bot],
  ['Dataset Explorer', Database],
  ['Model Performance', Activity]
];
const chartColors = ['#789b86', '#a9b8ad', '#c5a77b', '#8295a8'];
const number = value => Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 });
const monthLabel = value => {
  const [year, month] = String(value).split('-');
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(undefined, { month: 'short' });
};

function StatCard({ icon: Icon, label, value, detail, note }) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        <span className="stat-icon"><Icon size={18} strokeWidth={1.8} /></span>
      </div>
      <strong>{value}</strong>
      <div className="stat-foot"><span>{detail}</span>{note && <small>{note}</small>}</div>
    </article>
  );
}

function Panel({ title, subtitle, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      </div>
      {children}
    </section>
  );
}

function App() {
  const [page, setPage] = useState('Overview');
  const [data, setData] = useState(null);
  const [apiState, setApiState] = useState('Checking');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    meals_served: 250, kitchen_staff: 10, temperature_C: 24,
    humidity_percent: 55, day_of_week: new Date().getDay(),
    special_event: 0, past_waste_kg: 20,
    staff_experience: 'Intermediate', waste_category: 'vegetables'
  });
  const [prediction, setPrediction] = useState(null);
  const [predictBusy, setPredictBusy] = useState(false);
  const [predictError, setPredictError] = useState('');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([{
    role: 'assistant',
    text: 'Hello! I can help with food-waste knowledge and information contained in the project reference documents. Ask a question to get started.'
  }]);
  const [chatBusy, setChatBusy] = useState(false);

  useEffect(() => {
    fetch('/data/dashboard.json').then(response => {
      if (!response.ok) throw new Error('Dashboard data could not be loaded');
      return response.json();
    }).then(setData).catch(() => setData(null));

    const checkApi = () => api.health()
      .then(() => setApiState('Online'))
      .catch(() => setApiState('Offline'));
    checkApi();
    const timer = window.setInterval(checkApi, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const best = useMemo(
    () => data?.modelResults?.slice().sort((a, b) => b.R2 - a.R2)[0],
    [data]
  );

  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));

  async function runPrediction(event) {
    event.preventDefault();
    setPredictBusy(true);
    setPredictError('');
    setPrediction(null);
    try {
      const payload = {
        ...form,
        meals_served: Number(form.meals_served),
        kitchen_staff: Number(form.kitchen_staff),
        temperature_C: Number(form.temperature_C),
        humidity_percent: Number(form.humidity_percent),
        day_of_week: Number(form.day_of_week),
        special_event: Number(form.special_event),
        past_waste_kg: Number(form.past_waste_kg)
      };
      const result = await api.predict(payload);
      setPrediction(result.predicted_food_waste_kg);
    } catch (error) {
      setPredictError(error.message || 'Prediction could not be generated.');
    } finally {
      setPredictBusy(false);
    }
  }

  async function sendChat(event) {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || chatBusy) return;
    setMessages(current => [...current, { role: 'user', text: prompt }]);
    setQuestion('');
    setChatBusy(true);
    try {
      const result = await api.chat(prompt);
      setMessages(current => [...current, {
        role: 'assistant',
        text: result.answer || 'No answer was returned.',
        sources: result.sources || []
      }]);
    } catch (error) {
      setMessages(current => [...current, {
        role: 'assistant',
        text: `Assistant connection error: ${error.message}. Check that the FastAPI backend and local Ollama service are running.`
      }]);
    } finally {
      setChatBusy(false);
    }
  }

  const choosePage = name => {
    setPage(name);
    setMobileOpen(false);
  };

  const pageDescription = {
    Overview: 'A clear view of food-waste patterns, model insights and project activity.',
    Analytics: 'Explore trends and relationships across the cleaned training dataset.',
    Prediction: 'Estimate food waste using the trained machine-learning model.',
    'AI Assistant': 'Ask questions using the local AI model and project reference documents.',
    'Dataset Explorer': 'Review the fields used in the food-waste prediction workflow.',
    'Model Performance': 'Compare the saved regression evaluation metrics.'
  };

  const tooltipStyle = {
    background: '#ffffff', border: '1px solid #e5e9e5',
    borderRadius: 10, color: '#24352d', fontSize: 12, boxShadow: '0 8px 24px #23352b12'
  };

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Leaf size={21} strokeWidth={2.1} /></div>
          <div className="brand-copy"><strong>Leftover Lens</strong><span>FOOD INTELLIGENCE</span></div>
          <button className="sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button>
        </div>

        <div className="workspace-caption">WORKSPACE</div>
        <nav className="navigation">
          {nav.map(([name, Icon]) => (
            <button key={name} onClick={() => choosePage(name)} className={`nav-item ${page === name ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.8}/>
              <span>{name}</span>
              {page === name && <ChevronRight className="nav-chevron" size={15}/>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Sparkles size={16}/></div>
            <div><strong>Insight to action</strong><p>Use data to make more informed food-waste decisions.</p></div>
          </div>
          <div className="workspace-profile">
            <div className="profile-mark">LL</div>
            <div><strong>Project workspace</strong><span>Local environment</span></div>
            <span className="profile-status" title="Local workspace"><i/></span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20}/></button>
            <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{page}</strong></div>
          </div>
          <div className="topbar-right">
            <div className={`api-status ${apiState.toLowerCase()}`}>
              <span className="status-dot"/>
              <span>API {apiState === 'Online' ? 'connected' : apiState === 'Checking' ? 'checking' : 'offline'}</span>
            </div>
            <div className="topbar-divider"/>
            <div className="date-label"><CalendarDays size={15}/>{new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-header">
            <div>
              <div className="overline">LEFTOVER LENS AI <span/> FOOD WASTE INTELLIGENCE</div>
              <h1>{page === 'Overview' ? 'Good afternoon.' : page}</h1>
              <p>{pageDescription[page]}</p>
            </div>
            <div className="environment-tag"><span className="environment-icon"><ShieldCheck size={15}/></span> Local project environment</div>
          </div>

          {(page === 'Overview' || page === 'Analytics') && <>
            <div className="section-heading">
              <div><h2>At a glance</h2><p>Key indicators from the cleaned training dataset</p></div>
              <span className="dataset-status"><i/> Dataset loaded</span>
            </div>
            <div className="stats-grid">
              <StatCard icon={Database} label="Dataset records" value={data ? number(data.records) : '—'} detail="Cleaned training records"/>
              <StatCard icon={Leaf} label="Average food waste" value={data ? `${number(data.avgWaste)} kg` : '—'} detail="Per dataset record"/>
              <StatCard icon={ScaleIcon} label="Total recorded waste" value={data ? `${number(data.totalWaste)} kg` : '—'} detail="Across training records"/>
              <StatCard icon={Users} label="Average meals served" value={data ? number(data.avgMeals) : '—'} detail="Per dataset record"/>
            </div>

            <div className="section-heading chart-section-heading">
              <div><h2>Waste analytics</h2><p>Explore trends and relationships in the available data</p></div>
              <span className="muted-caption"><Clock3 size={14}/> Historical dataset view</span>
            </div>
            <div className="charts-grid">
              <Panel title="Monthly food-waste trend" subtitle="Recorded average food waste by month" className="chart-panel chart-wide">
                <div className="chart-legend"><span className="legend-line"/><span>Food waste (kg)</span></div>
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data?.monthly || []} margin={{ top: 12, right: 8, left: -16, bottom: 0 }}>
                      <defs><linearGradient id="wasteArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#789b86" stopOpacity={0.22}/><stop offset="95%" stopColor="#789b86" stopOpacity={0.01}/></linearGradient></defs>
                      <CartesianGrid stroke="#edf0ed" strokeDasharray="3 4" vertical={false}/>
                      <XAxis dataKey="month" tickFormatter={monthLabel} tick={{ fill: '#89948d', fontSize: 11 }} axisLine={false} tickLine={false} dy={8}/>
                      <YAxis tick={{ fill: '#89948d', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} labelFormatter={monthLabel} formatter={value => [`${number(value)} kg`, 'Food waste']}/>
                      <Area type="monotone" dataKey="food_waste_kg" stroke="#648773" strokeWidth={2.4} fill="url(#wasteArea)" activeDot={{ r: 4, fill: '#648773', stroke: '#fff', strokeWidth: 2 }}/>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Panel>

              <Panel title="Waste by category" subtitle="Average food waste across categories" className="chart-panel">
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.categories || []} layout="vertical" margin={{ top: 6, right: 14, left: 4, bottom: 0 }}>
                      <CartesianGrid stroke="#edf0ed" horizontal={false}/>
                      <XAxis type="number" tick={{ fill: '#89948d', fontSize: 10 }} axisLine={false} tickLine={false}/>
                      <YAxis dataKey="category_label" type="category" tick={{ fill: '#65736a', fontSize: 11 }} width={78} axisLine={false} tickLine={false}/>
                      <Tooltip contentStyle={tooltipStyle} formatter={value => [`${number(value)} kg`, 'Average waste']}/>
                      <Bar dataKey="food_waste_kg" radius={[0, 5, 5, 0]} barSize={19}>
                        {(data?.categories || []).map((item, index) => <Cell key={item.category_label} fill={chartColors[index % chartColors.length]}/>)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>

              <Panel title="Meals served and food waste" subtitle="Sampled observations from the training dataset" className="chart-panel chart-wide">
                <div className="chart-area scatter-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 12, right: 18, bottom: 8, left: 0 }}>
                      <CartesianGrid stroke="#edf0ed" strokeDasharray="3 4"/>
                      <XAxis type="number" dataKey="meals_served" name="Meals served" tick={{ fill: '#89948d', fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: 'Meals served', position: 'insideBottom', offset: -2, fill: '#89948d', fontSize: 10 }}/>
                      <YAxis type="number" dataKey="food_waste_kg" name="Food waste" tick={{ fill: '#89948d', fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: 'Food waste (kg)', angle: -90, position: 'insideLeft', fill: '#89948d', fontSize: 10 }}/>
                      <ZAxis range={[28, 28]}/>
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={tooltipStyle} formatter={(value, name) => [number(value), name]}/>
                      <Scatter data={data?.scatter || []} fill="#789b86" fillOpacity={0.65}/>
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </div>
          </>}

          {page === 'Prediction' && <div className="prediction-layout">
            <Panel title="Food-waste prediction" subtitle="Provide kitchen and meal details to estimate food waste." className="prediction-form-panel">
              <form className="form-grid" onSubmit={runPrediction}>
                <label>Date<input type="date" value={form.date} onChange={event => update('date', event.target.value)} required/></label>
                <label>Meals served<input type="number" min="0" value={form.meals_served} onChange={event => update('meals_served', event.target.value)} required/></label>
                <label>Kitchen staff<input type="number" min="0" value={form.kitchen_staff} onChange={event => update('kitchen_staff', event.target.value)} required/></label>
                <label>Temperature (°C)<input type="number" step="any" value={form.temperature_C} onChange={event => update('temperature_C', event.target.value)} required/></label>
                <label>Humidity (%)<input type="number" min="0" max="100" step="any" value={form.humidity_percent} onChange={event => update('humidity_percent', event.target.value)} required/></label>
                <label>Past waste (kg)<input type="number" min="0" step="any" value={form.past_waste_kg} onChange={event => update('past_waste_kg', event.target.value)} required/></label>
                <label>Day of week<select value={form.day_of_week} onChange={event => update('day_of_week', event.target.value)}>{['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((day, index) => <option value={index} key={day}>{day}</option>)}</select></label>
                <label>Special event<select value={form.special_event} onChange={event => update('special_event', event.target.value)}><option value="0">No</option><option value="1">Yes</option></select></label>
                <label>Staff experience<select value={form.staff_experience} onChange={event => update('staff_experience', event.target.value)}><option>Beginner</option><option>Intermediate</option><option>Experienced</option></select></label>
                <label>Waste category<select value={form.waste_category} onChange={event => update('waste_category', event.target.value)}>{['vegetables','fruits','dairy','meat','grains','other'].map(category => <option key={category}>{category}</option>)}</select></label>
                <button className="primary-button form-submit" disabled={predictBusy}>{predictBusy ? 'Generating prediction…' : 'Generate prediction'} <ArrowUpRight size={17}/></button>
              </form>
              {predictError && <div className="error-message"><AlertCircle size={17}/>{predictError}</div>}
            </Panel>
            <section className="panel prediction-result">
              <div className="result-icon"><Gauge size={25}/></div>
              <span className="result-kicker">MODEL ESTIMATE</span>
              <h2>{prediction === null ? 'Your result will appear here' : `${number(prediction)} kg`}</h2>
              <p>{prediction === null ? 'Complete the form and generate a prediction to view the estimated food waste.' : 'Estimated food waste from the trained machine-learning model.'}</p>
              {prediction !== null && <div className="result-success"><CheckCircle2 size={16}/> Prediction generated</div>}
              <div className="result-disclaimer"><CircleHelp size={16}/><span>Results depend on the input values and the training data range.</span></div>
            </section>
          </div>}

          {page === 'AI Assistant' && <div className="assistant-layout">
            <Panel title="Project knowledge assistant" subtitle="Local AI responses grounded in the available reference documents." className="assistant-panel">
              <div className="assistant-context"><span className="assistant-context-icon"><Bot size={17}/></span><div><strong>Local assistant</strong><small>Connected to the FastAPI service and Ollama when available</small></div><span className={`assistant-live ${apiState === 'Online' ? 'is-online' : ''}`}><i/>{apiState === 'Online' ? 'API online' : 'Check API'}</span></div>
              <div className="chat-messages" aria-live="polite">
                {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
                  <div className="message-avatar">{message.role === 'assistant' ? <Bot size={17}/> : 'YOU'}</div>
                  <div className="message-content">
                    <div className="message-meta"><strong>{message.role === 'assistant' ? 'Leftover Lens AI' : 'You'}</strong><span>{message.role === 'assistant' ? 'Assistant' : 'Message'}</span></div>
                    <p>{message.text}</p>
                    {message.sources?.length > 0 && <div className="source-list"><strong><FileText size={13}/> References</strong>{message.sources.map((source, index2) => <span key={`${source.source}-${index2}`}>{source.source}{source.page !== null && source.page !== undefined ? ` · page ${source.page + 1}` : ''}</span>)}</div>}
                  </div>
                </div>)}
                {chatBusy && <div className="thinking-row"><span/><span/><span/> Searching project knowledge…</div>}
              </div>
              <form className="chat-compose" onSubmit={sendChat}>
                <input value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about the project, food waste, or reference documents…" aria-label="Ask the AI assistant"/>
                <button className="primary-button" disabled={chatBusy || !question.trim()}>{chatBusy ? 'Thinking…' : <><Send size={16}/> Send</>}</button>
              </form>
              <div className="assistant-footnote"><ShieldCheck size={14}/> Responses use your local project setup and retrieved reference material.</div>
            </Panel>
          </div>}

          {page === 'Dataset Explorer' && <>
            <div className="stats-grid">
              <StatCard icon={Database} label="Training records" value={data ? number(data.records) : '—'} detail="Processed training dataset"/>
              <StatCard icon={Activity} label="Model features" value="10" detail="Input fields"/>
              <StatCard icon={CloudSun} label="Environment fields" value="2" detail="Temperature and humidity"/>
              <StatCard icon={TargetIcon} label="Prediction target" value="food_waste_kg" detail="Regression target"/>
            </div>
            <Panel title="Dataset fields" subtitle="Columns identified in the cleaned training dataset">
              <div className="table-wrap"><table><thead><tr><th>Column</th><th>Description</th><th>Role</th></tr></thead><tbody>
                {[
                  ['ID','Unique row identifier','Identifier'], ['date','Record date','Feature'],
                  ['meals_served','Number of meals served','Feature'], ['kitchen_staff','Kitchen staff count','Feature'],
                  ['temperature_C','Temperature in Celsius','Feature'], ['humidity_percent','Humidity percentage','Feature'],
                  ['day_of_week','Day index','Feature'], ['special_event','Special event indicator','Feature'],
                  ['past_waste_kg','Previous waste in kg','Feature'], ['staff_experience','Staff experience level','Feature'],
                  ['waste_category','Food category','Feature'], ['food_waste_kg','Food waste in kilograms','Target']
                ].map(row => <tr key={row[0]}><td><code>{row[0]}</code></td><td>{row[1]}</td><td><span className={`role-tag ${row[2] === 'Target' ? 'target' : ''}`}>{row[2]}</span></td></tr>)}
              </tbody></table></div>
            </Panel>
          </>}

          {page === 'Model Performance' && <>
            <div className="stats-grid">
              <StatCard icon={BrainCircuit} label="Best evaluated model" value={best?.Model || '—'} detail="Highest R² in saved results"/>
              <StatCard icon={Activity} label="R² score" value={best ? best.R2.toFixed(4) : '—'} detail="Evaluation score"/>
              <StatCard icon={Gauge} label="Mean absolute error" value={best ? best.MAE.toFixed(3) : '—'} detail="MAE"/>
              <StatCard icon={ChartNoAxesCombined} label="Root mean squared error" value={best ? best.RMSE.toFixed(3) : '—'} detail="RMSE"/>
            </div>
            <Panel title="Model comparison" subtitle="Metrics loaded from the saved evaluation results">
              <div className="table-wrap"><table><thead><tr><th>Model</th><th>MAE</th><th>RMSE</th><th>R²</th></tr></thead><tbody>
                {(data?.modelResults || []).map(result => <tr key={result.Model}><td><strong>{result.Model}</strong></td><td>{result.MAE.toFixed(3)}</td><td>{result.RMSE.toFixed(3)}</td><td><span className="metric-value">{result.R2.toFixed(4)}</span></td></tr>)}
              </tbody></table></div>
              <div className="metric-note"><div className="metric-note-icon"><CircleHelp size={17}/></div><div><strong>Understanding the metrics</strong><p>Lower MAE and RMSE indicate smaller prediction errors. Higher R² indicates that the model explains more variation in the target within the evaluation data.</p></div></div>
            </Panel>
          </>}

          <footer className="page-footer"><span>© 2026 Leftover Lens AI</span><span>Food intelligence for smarter decisions</span></footer>
        </div>
      </main>
    </div>
  );
}

function ScaleIcon(props) { return <Utensils {...props}/>; }
function TargetIcon(props) { return <Activity {...props}/>; }

export default App;
