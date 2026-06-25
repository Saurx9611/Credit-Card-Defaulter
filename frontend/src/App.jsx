import { useState } from 'react'
import { getPrediction } from './services/api'
import { ShieldCheck, ShieldAlert, Activity, ChevronRight, CornerDownRight, CheckCircle2, AlertTriangle } from 'lucide-react'

// Friendly UI mappings for the Thoracic Surgery -> Credit Default features
const FEATURE_LABELS = {
  AGE: "Applicant Age",
  DGN: "Primary Income Source",
  PRE6: "Employment Stability",
  PRE4: "Requested Credit Limit",
  PRE5: "Average Monthly Expenses",
  PRE7: "Missed Payments (Past 12 Months)",
  PRE8: "Active Defaults or Collections",
  PRE9: "High Debt-to-Income Ratio (>40%)",
  PRE10: "Recent Credit Inquiries (>3 in 6 mos)",
  PRE11: "Recent Credit Score Drop (>50 pts)",
  PRE14: "Length of Credit History",
  PRE17: "Co-signer or Guarantor Present",
  PRE19: "Bankruptcy History (Past 7 Years)",
  PRE25: "Accounts Currently Over-Limit",
  PRE30: "Housing Status (Renter)",
  PRE32: "High Credit Utilization (>70%)"
};

const FEATURE_DESCRIPTIONS = {
  AGE: "Age of the credit applicant in years.",
  DGN: "Category representing primary source of earnings.",
  PRE6: "Job stability status based on current tenure.",
  PRE4: "Requested credit limit in $10k USD units (e.g. 2.5 = $25,000).",
  PRE5: "Self-reported monthly living costs in $1,000 USD units (e.g. 1.2 = $1,200).",
  PRE7: "One or more late payments on open accounts in the past year.",
  PRE8: "Unresolved collections or default cases in file.",
  PRE9: "Total debt obligations consume more than 40% of income.",
  PRE10: "Frequent credit checks by other financial institutions.",
  PRE11: "A sharp recent decline in credit bureau rating.",
  PRE14: "Total span of time since opening first credit account.",
  PRE17: "A joint applicant or guarantor is backing this application.",
  PRE19: "Active or past personal bankruptcy registry.",
  PRE25: "One or more credit cards currently have outstanding balances above limits.",
  PRE30: "Renting home/apartment instead of owning real estate.",
  PRE32: "Using more than 70% of total available revolving limits."
};

function App() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  // Internal state initialized to baseline model expectation
  const [formData, setFormData] = useState({
    DGN: 3,     
    PRE4: 2.5,
    PRE5: 1.2,
    PRE6: 0,
    PRE7: 0,
    PRE8: 0,
    PRE9: 0,
    PRE10: 1,
    PRE11: 0,
    PRE14: 1,
    PRE17: 0,
    PRE19: 0,
    PRE25: 0,
    PRE30: 1,
    PRE32: 0,
    AGE: 60
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: Number(value)
    })
  }

  const handleToggleChange = (name, checked) => {
    setFormData({
      ...formData,
      [name]: checked ? 1 : 0
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await getPrediction(formData)
      setResult(response.data)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#010101] text-white font-sans selection:bg-white selection:text-black">
      {/* Decorative Grid Line Overlays */}
      <div className="fixed inset-0 pointer-events-none grid grid-cols-4 border-x border-neutral-900/40">
        <div className="border-r border-neutral-900/20 h-full"></div>
        <div className="border-r border-neutral-900/20 h-full"></div>
        <div className="border-r border-neutral-900/20 h-full"></div>
        <div></div>
      </div>

      <header className="relative border-b border-neutral-800 bg-[#010101] z-10">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-xs font-mono tracking-[0.4em] text-neutral-500 uppercase">SYS_CORE // XGBOOST INFERENCE</span>
            <h1 className="text-3xl font-extralight tracking-[0.15em] uppercase text-white mt-1">
              CREDIT RISK <span className="font-semibold">EVALUATOR</span>
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-neutral-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              ML SERVICE CONNECTED
            </span>
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 z-10">
        
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 space-y-12">
          
          <div className="space-y-4">
            <h2 className="text-xs font-mono tracking-[0.3em] uppercase text-neutral-400">01 / APPLICANT PROFILE DETAILS</h2>
            <p className="text-neutral-400 text-sm max-w-xl leading-relaxed">
              Complete the high-fidelity credit profile form. Inputs will be normalized and evaluated in real-time by the XGBoost scoring engine.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            
            {/* Group A: Employment & Demographics */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
                <span className="text-xs font-mono text-neutral-500 font-bold">A.</span>
                <h3 className="text-xs font-mono tracking-[0.2em] uppercase text-neutral-300">Employment & Demographics</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Age */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono uppercase text-neutral-400">{FEATURE_LABELS.AGE}</label>
                  <input 
                    type="number" 
                    name="AGE" 
                    min="18"
                    max="100"
                    value={formData.AGE} 
                    onChange={handleInputChange} 
                    className="w-full bg-[#0d0d0d] border border-neutral-800 py-3 px-4 text-white focus:outline-none focus:border-white transition-all duration-300 font-mono text-sm"
                  />
                  <p className="text-[10px] text-neutral-500 leading-tight">{FEATURE_DESCRIPTIONS.AGE}</p>
                </div>

                {/* Primary Income Source */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono uppercase text-neutral-400">{FEATURE_LABELS.DGN}</label>
                  <select 
                    name="DGN" 
                    value={formData.DGN} 
                    onChange={handleInputChange} 
                    className="w-full bg-[#0d0d0d] border border-neutral-800 py-3 px-4 text-white focus:outline-none focus:border-white transition-all duration-300 font-mono text-sm"
                  >
                    <option value="1">Government / Public Sector</option>
                    <option value="2">Private Corporate / Executive</option>
                    <option value="3">Self-Employed Professional</option>
                    <option value="4">Small Business Owner</option>
                    <option value="5">Freelancer / Contract Worker</option>
                    <option value="6">Student / Retired</option>
                    <option value="8">Unemployed / Other</option>
                  </select>
                  <p className="text-[10px] text-neutral-500 leading-tight">{FEATURE_DESCRIPTIONS.DGN}</p>
                </div>

                {/* Job Stability */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono uppercase text-neutral-400">{FEATURE_LABELS.PRE6}</label>
                  <select 
                    name="PRE6" 
                    value={formData.PRE6} 
                    onChange={handleInputChange} 
                    className="w-full bg-[#0d0d0d] border border-neutral-800 py-3 px-4 text-white focus:outline-none focus:border-white transition-all duration-300 font-mono text-sm"
                  >
                    <option value="0">Stable (3+ Years Tenure)</option>
                    <option value="1">Moderate (1-3 Years Tenure)</option>
                    <option value="2">Unstable (Under 1 Year / Temp)</option>
                  </select>
                  <p className="text-[10px] text-neutral-500 leading-tight">{FEATURE_DESCRIPTIONS.PRE6}</p>
                </div>
              </div>
            </div>

            {/* Group B: Financial Profile */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
                <span className="text-xs font-mono text-neutral-500 font-bold">B.</span>
                <h3 className="text-xs font-mono tracking-[0.2em] uppercase text-neutral-300">Financial Allocations</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Credit Limit */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono uppercase text-neutral-400">
                    {FEATURE_LABELS.PRE4} ($10k USD units)
                  </label>
                  <input 
                    type="number" 
                    step="0.1"
                    name="PRE4" 
                    value={formData.PRE4} 
                    onChange={handleInputChange} 
                    className="w-full bg-[#0d0d0d] border border-neutral-800 py-3 px-4 text-white focus:outline-none focus:border-white transition-all duration-300 font-mono text-sm"
                  />
                  <p className="text-[10px] text-neutral-500 leading-tight">
                    {FEATURE_DESCRIPTIONS.PRE4} Currently requested.
                  </p>
                </div>

                {/* Monthly Expenses */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono uppercase text-neutral-400">
                    {FEATURE_LABELS.PRE5} ($1k USD units)
                  </label>
                  <input 
                    type="number" 
                    step="0.1"
                    name="PRE5" 
                    value={formData.PRE5} 
                    onChange={handleInputChange} 
                    className="w-full bg-[#0d0d0d] border border-neutral-800 py-3 px-4 text-white focus:outline-none focus:border-white transition-all duration-300 font-mono text-sm"
                  />
                  <p className="text-[10px] text-neutral-500 leading-tight">
                    {FEATURE_DESCRIPTIONS.PRE5} Self-reported monthly overheads.
                  </p>
                </div>
              </div>
            </div>

            {/* Group C: Credit Telemetry Switches */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
                <span className="text-xs font-mono text-neutral-500 font-bold">C.</span>
                <h3 className="text-xs font-mono tracking-[0.2em] uppercase text-neutral-300">Credit Registry Telemetry</h3>
              </div>

              {/* History Length select */}
              <div className="space-y-2 max-w-md">
                <label className="block text-xs font-mono uppercase text-neutral-400">{FEATURE_LABELS.PRE14}</label>
                <select 
                  name="PRE14" 
                  value={formData.PRE14} 
                  onChange={handleInputChange} 
                  className="w-full bg-[#0d0d0d] border border-neutral-800 py-3 px-4 text-white focus:outline-none focus:border-white transition-all duration-300 font-mono text-sm"
                >
                  <option value="1">Established History (Over 10 Years)</option>
                  <option value="2">Mature History (5 to 10 Years)</option>
                  <option value="3">Young History (2 to 5 Years)</option>
                  <option value="4">New Registry (Under 2 Years)</option>
                </select>
                <p className="text-[10px] text-neutral-500 leading-tight">{FEATURE_DESCRIPTIONS.PRE14}</p>
              </div>

              {/* Risk switches grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {[
                  'PRE7', // Missed payments
                  'PRE8', // Active defaults
                  'PRE9', // Debt-to-income > 40%
                  'PRE10', // Inquiries > 3
                  'PRE11', // Credit score drop
                  'PRE17', // Co-signer
                  'PRE19', // Bankruptcy
                  'PRE25', // Over-limit
                  'PRE30', // Rents Home
                  'PRE32'  // Credit utilization > 70%
                ].map((key) => (
                  <label 
                    key={key} 
                    className="flex items-start justify-between cursor-pointer p-4 border border-neutral-900 bg-[#080808] hover:border-neutral-700 transition-all duration-300 select-none"
                  >
                    <div className="flex flex-col pr-4">
                      <span className="text-xs font-mono uppercase text-neutral-200 tracking-wide">
                        {FEATURE_LABELS[key]}
                      </span>
                      <span className="text-[10px] text-neutral-500 mt-1 leading-tight">
                        {FEATURE_DESCRIPTIONS[key]}
                      </span>
                    </div>
                    <div className="relative flex items-center pt-1">
                      <input 
                        type="checkbox" 
                        checked={formData[key] === 1}
                        onChange={(e) => handleToggleChange(key, e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-neutral-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-neutral-400 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-white peer-checked:after:bg-black"></div>
                    </div>
                  </label>
                ))}

              </div>
            </div>

            {/* Submit Section */}
            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-white text-black font-semibold text-xs tracking-[0.25em] uppercase py-4 hover:bg-neutral-200 transition-all duration-300 disabled:bg-neutral-800 disabled:text-neutral-500 cursor-pointer font-mono"
              >
                {loading ? 'RUNNING MODEL INFERENCE...' : 'SUBMIT FOR TELEMETRY ANALYSIS //'}
              </button>
            </div>

          </form>

        </div>

        {/* Right Column: Execution Output */}
        <div className="lg:col-span-5 relative lg:border-l lg:border-neutral-800 lg:pl-12 space-y-8">
          
          <div className="sticky top-12 space-y-8">
            
            <div className="space-y-4">
              <h2 className="text-xs font-mono tracking-[0.3em] uppercase text-neutral-400">02 / MODEL RESPONSE TELEMETRY</h2>
              <p className="text-neutral-500 text-xs leading-relaxed font-mono">
                Real-time scoring output from the active microservice pipeline. 
              </p>
            </div>

            {error && (
              <div className="border border-red-900 bg-red-950/20 p-6 space-y-2">
                <div className="flex items-center gap-2 text-red-500 font-mono text-xs uppercase tracking-wider">
                  <AlertTriangle size={16} />
                  Gateway Communication Failure
                </div>
                <p className="text-xs text-red-400/80 font-mono leading-relaxed">{error}</p>
              </div>
            )}

            {!result && !error && !loading && (
              <div className="border border-neutral-900 bg-[#050505] p-12 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px]">
                <Activity size={32} className="text-neutral-700 animate-pulse" />
                <div className="space-y-1">
                  <p className="text-xs font-mono uppercase text-neutral-400 tracking-wider">System Standing By</p>
                  <p className="text-[10px] font-mono text-neutral-600">Submit the query profile to execute probability predictions.</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="border border-neutral-800 bg-[#030303] p-12 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-8 h-8 border-t-2 border-white rounded-full animate-spin"></div>
                <div className="space-y-1">
                  <p className="text-xs font-mono uppercase text-white tracking-widest">Inference In Progress</p>
                  <p className="text-[10px] font-mono text-neutral-500">Querying XGBoost container engine...</p>
                </div>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                
                {/* Result header summary */}
                <div className={`border p-6 space-y-4 ${result.prediction === 1 ? 'border-red-800 bg-red-950/10' : 'border-neutral-800 bg-[#050505]'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase">INFERENCE CODE // {result.prediction}</span>
                    {result.prediction === 1 ? (
                      <span className="flex items-center gap-1 text-[10px] font-mono uppercase text-red-400 bg-red-950/40 px-2 py-0.5 border border-red-900/50">
                        <ShieldAlert size={12} /> High Risk
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-mono uppercase text-emerald-400 bg-emerald-950/40 px-2 py-0.5 border border-emerald-900/50">
                        <ShieldCheck size={12} /> Safe / Verified
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-mono uppercase text-neutral-400">Default Probability</p>
                    <p className="text-5xl font-extralight tracking-tight text-white font-mono">
                      {(result.risk_score * 100).toFixed(2)}%
                    </p>
                  </div>

                  <div className="border-t border-neutral-900 pt-4">
                    <p className="text-[10px] font-mono text-neutral-500 leading-relaxed">
                      {result.prediction === 1 
                        ? "Warning: The profile presents telemetry metrics strongly correlated with historical credit card risk defaults." 
                        : "Verification check passed. Features fall within nominal boundaries with minimal default profile projection."}
                    </p>
                  </div>
                </div>

                {/* SHAP Telemetry Chart */}
                <div className="border border-neutral-800 p-6 space-y-6 bg-[#030303]">
                  <div>
                    <h3 className="text-xs font-mono tracking-[0.2em] uppercase text-neutral-300">SHAP Telemetry Breakdown</h3>
                    <p className="text-[10px] text-neutral-500 mt-1 font-mono">Relative metric impacts on credit risk decision.</p>
                  </div>

                  <div className="space-y-4">
                    {Object.entries(result.shap_values)
                      .map(([key, val]) => ({
                        key,
                        label: FEATURE_LABELS[key] || key,
                        value: val,
                        abs: Math.abs(val)
                      }))
                      // Sort by absolute value (most significant first)
                      .sort((a, b) => b.abs - a.abs)
                      .slice(0, 8) // Limit to top 8 factors for premium spacing
                      .map(({ key, label, value }) => {
                        const isPositive = value > 0;
                        return (
                          <div key={key} className="space-y-1.5 font-mono text-xs">
                            <div className="flex items-center justify-between text-neutral-300 text-[11px]">
                              <span className="truncate pr-2">{label}</span>
                              <span className={isPositive ? 'text-red-400' : 'text-emerald-400'}>
                                {isPositive ? '+' : ''}{value.toFixed(4)}
                              </span>
                            </div>
                            <div className="h-1.5 bg-neutral-900 relative overflow-hidden">
                              <div 
                                className={`h-full absolute top-0 transition-all duration-500 ${isPositive ? 'bg-red-500/80' : 'bg-emerald-500/80'}`}
                                style={{
                                  width: `${Math.min(100, Math.abs(value) * 50)}%`, // scale multiplier for visual readability
                                  left: '0'
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <div className="border-t border-neutral-900 pt-4 flex items-center justify-between text-[10px] font-mono text-neutral-500">
                    <span>* POSITIVE VALUES INCREASE RISK</span>
                    <span>* NEGATIVE VALUES DECREASE RISK</span>
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>

      </main>

      <footer className="border-t border-neutral-900 bg-black mt-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row md:items-center md:justify-between text-xs font-mono text-neutral-600 gap-4">
          <p>© {new Date().getFullYear()} CREDIT RISK EVALUATION SYSTEM. PROTOTYPE INTERFACE.</p>
          <p>ENGINEERED BY LOCOMOTIVE DIRECTIVES.</p>
        </div>
      </footer>
    </div>
  )
}

export default App