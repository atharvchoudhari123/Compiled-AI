/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ShieldCheck, TrendingUp, DollarSign, Users, Award, 
  HelpCircle, Settings, Percent, Zap, AlertTriangle, Sparkles, Building2, Check 
} from "lucide-react";

export default function FreeTierStrategy() {
  // Simulator inputs
  const [dailyUsers, setDailyUsers] = useState<number>(50000);
  const [avgQueries, setAvgQueries] = useState<number>(10);
  const [conversionRate, setConversionRate] = useState<number>(2.5); // % of premium users
  const [premiumPrice, setPremiumPrice] = useState<number>(15); // $ / month
  const [adCpm, setAdCpm] = useState<number>(8.5); // $ CPM (revenue per 1000 pageviews)
  const [enterpriseCount, setEnterpriseCount] = useState<number>(45); // Enterprise business clients
  const [enterpriseLicense, setEnterpriseLicense] = useState<number>(250); // $ / month / enterprise

  // Calculations
  const monthlyActiveUsers = dailyUsers * 3; // Emulating 3x multiplier from DAU to MAU
  const premiumUsers = (monthlyActiveUsers * conversionRate) / 100;
  
  // Expenses (Inference model compute costs)
  // Gemini 3.5 Flash cost: ~$0.000075 per average query call (including input token bounds and contextual prompt history)
  const averageInferenceCostPerQuery = 0.000085; 
  const monthlyInferenceRequests = dailyUsers * avgQueries * 30;
  const monthlyComputeExpense = monthlyInferenceRequests * averageInferenceCostPerQuery;
  const monthlyBandwidthAndStaging = (dailyUsers * 30 * 0.002); // $0.002 per user month
  const totalOperatingCosts = monthlyComputeExpense + monthlyBandwidthAndStaging;

  // Revenues
  const monthlySubscriptionRev = premiumUsers * premiumPrice;
  // Free users see standard contextual ads. Ad displays are displayed on average of 2 ad units per session
  const freeUsersSessionFactor = monthlyActiveUsers * (100 - conversionRate) / 100;
  const monthlyAdRev = (freeUsersSessionFactor * 25 * (adCpm / 1000)); // Simulating 25 free sessions a month
  const monthlyEnterpriseRev = enterpriseCount * enterpriseLicense;
  const totalRevenues = monthlySubscriptionRev + monthlyAdRev + monthlyEnterpriseRev;

  const netCashMargin = totalRevenues - totalOperatingCosts;
  const marginPercentage = totalOperatingCosts > 0 ? (netCashMargin / totalRevenues) * 100 : 0;
  
  // Sustainability Grade calculation
  let grade = "Endangered ❌";
  let gradeColor = "text-red-400 bg-red-950/20 border-red-900/30";
  if (netCashMargin > 25000) {
    grade = "Highly Profitable! 🚀";
    gradeColor = "text-emerald-400 bg-emerald-950/20 border-emerald-950/35";
  } else if (netCashMargin > 5000) {
    grade = "Fully Sustainable & Safe ✅";
    gradeColor = "text-violet-400 bg-violet-950/20 border-violet-850/30";
  } else if (netCashMargin > 0) {
    grade = "Barely Sustainable (Struggling) ⚠️";
    gradeColor = "text-yellow-400 bg-yellow-950/20 border-yellow-850/30";
  }

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-6" id="monetization-strategy-root">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-violet-950/30 to-slate-900/85 border border-slate-805 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 flex gap-4 pointer-events-none">
          <DollarSign className="w-24 h-24 text-violet-400" />
        </div>
        
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-violet-600/10 border border-violet-500/20 text-violet-400 rounded-xl">
            <ShieldCheck className="w-5 h-5 fill-violet-950/30" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-violet-450 font-bold block">RECONCILING VALUE & SUSTAINABILITY</span>
            <h1 className="text-xl font-bold text-white tracking-tight">Free-to-Use Core Strategy Blueprint</h1>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2 max-w-3xl leading-relaxed font-light">
          We propose structured, non-obtrusive, highly ethical revenue models keeping the AI engine completely **free for all basic users**. By subsidizing compute requirements under a cooperative, three-part freemium umbrella, we maintain core functionality without paywalls or tracking pixels.
        </p>
      </div>

      {/* CORE FOUR PILLARS GROUP */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Pillar 1 */}
        <div className="bg-[#141417] border border-slate-850 rounded-xl p-4 space-y-3 shadow-md hover:border-violet-550/20 transition-all">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-900/10 border border-emerald-550/20 flex items-center justify-center text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-xs text-slate-100 uppercase tracking-wide">1. Model Tiering / Co-Pays</h3>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal font-light">
            Basic models (e.g. Gemini 3.5 Flash, Llama 3.3) are <strong>100% free and unlimited</strong>. Advanced models (e.g. Claude 3.5 Sonnet, GPT-4o) are hosted under a **co-payment model** or a client's own API keys (BYOK), which costs zero server overhead.
          </p>
          <div className="text-[10px] font-mono text-emerald-400 bg-emerald-950/15 border border-emerald-900/20 p-2 rounded">
            Value: Keeps standard AI free forever.
          </div>
        </div>

        {/* Pillar 2 */}
        <div className="bg-[#141417] border border-slate-850 rounded-xl p-4 space-y-3 shadow-md hover:border-violet-550/20 transition-all">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-900/10 border border-blue-550/20 flex items-center justify-center text-blue-400">
              <Building2 className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-xs text-slate-100 uppercase tracking-wide">2. Enterprise Api Licensing</h3>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal font-light">
            Businesses pay flat-rate licenses to use OmniSynth's directory-organizer and VS Code automation hooks across departments. Our B2B revenues heavily subsidize B2C consumer compute workloads.
          </p>
          <div className="text-[10px] font-mono text-blue-400 bg-blue-950/15 border border-blue-900/20 p-2 rounded">
            Value: Enterprise profits fuel community scale.
          </div>
        </div>

        {/* Pillar 3 */}
        <div className="bg-[#141417] border border-slate-850 rounded-xl p-4 space-y-3 shadow-md hover:border-violet-550/20 transition-all">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-900/10 border border-violet-550/20 flex items-center justify-center text-violet-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-xs text-slate-100 uppercase tracking-wide">3. Premium Workspace Skins</h3>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal font-light">
            Keep features intact while charging for optional aesthetic embellishments: specialized dark themes (e.g. Midnight Cyberpunk), custom UI sounds, high-fidelity widgets, and extended telemetry clocks.
          </p>
          <div className="text-[10px] font-mono text-violet-400 bg-violet-950/15 border border-violet-900/20 p-2 rounded">
            Value: Absolute functional parity for free tier.
          </div>
        </div>

        {/* Pillar 4 */}
        <div className="bg-[#141417] border border-slate-850 rounded-xl p-4 space-y-3 shadow-md hover:border-violet-550/20 transition-all">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-900/10 border border-amber-550/20 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-xs text-slate-100 uppercase tracking-wide">4. Ethical Native Placements</h3>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal font-light">
            Ethical, carbon-neutral, cookieless text-based sponsorships (similar to ReadTheDocs). Zero behavioral tracking! Sponsors are restricted strictly to specialized, vetted developer utilities.
          </p>
          <div className="text-[10px] font-mono text-amber-400 bg-amber-950/15 border border-amber-900/20 p-2 rounded">
            Value: High-privacy, high-efficiency revenue.
          </div>
        </div>

      </div>

      {/* CORE DYNAMIC SIMULATOR ELEMENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* SLIDERS INPUT BLOCK */}
        <div className="lg:col-span-7 bg-[#141417] border border-slate-850 rounded-xl p-5 space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Settings className="w-4 h-4 text-violet-400" />
              <span>Interactive Sustainability & Resource Simulator</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Vary the application's parameters below to test structural viability under authentic LLM computation expenses.
            </p>
          </div>

          <div className="space-y-4">
            {/* Input 1: DAU */}
            <div className="space-y-1.5ClassName">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Daily Active Users (DAU)</span>
                <span className="text-violet-400 font-mono font-bold">{(dailyUsers / 1000).toFixed(0)}K Users</span>
              </div>
              <input
                type="range"
                min="5000"
                max="250000"
                step="5000"
                value={dailyUsers}
                onChange={(e) => setDailyUsers(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
            </div>

            {/* Input 2: Queries */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Average Free Queries per user / day</span>
                <span className="text-violet-400 font-mono font-bold">{avgQueries} Calls</span>
              </div>
              <input
                type="range"
                min="2"
                max="40"
                step="1"
                value={avgQueries}
                onChange={(e) => setAvgQueries(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
            </div>

            {/* Input 3: Premium Conversions */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Premium Convert Rate (Themes & BYOK skins)</span>
                <span className="text-violet-400 font-mono font-bold">{conversionRate.toFixed(1)}% Conversion</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.1"
                value={conversionRate}
                onChange={(e) => setConversionRate(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
              <p className="text-[10px] text-slate-500 italic">Industry standard is 1.5% to 4.0% for developer apps.</p>
            </div>

            {/* Input 4: Ad CPM */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Ethical Context Sponsor CPM (Click-free ad target)</span>
                <span className="text-violet-400 font-mono font-bold">${adCpm.toFixed(2)} CPM</span>
              </div>
              <input
                type="range"
                min="2.00"
                max="25.00"
                step="0.50"
                value={adCpm}
                onChange={(e) => setAdCpm(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
            </div>

            {/* Input 5: Enterprise customers */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Enterprise B2B API Subscriptions</span>
                <span className="text-violet-400 font-mono font-bold">{enterpriseCount} Corporate Contracts</span>
              </div>
              <input
                type="range"
                min="5"
                max="200"
                step="5"
                value={enterpriseCount}
                onChange={(e) => setEnterpriseCount(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
            </div>
          </div>
        </div>

        {/* SIMULATOR METRIQUE REPORT DISPATCH */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-900 rounded-xl p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-900 pb-2.5 flex justify-between items-center">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">PROJECTED RESOURCE SPREADSHEEET</span>
              <span className="text-[9px] bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-slate-400 uppercase font-mono">Month Basis</span>
            </div>

            {/* Economics Lines */}
            <div className="space-y-2.5 text-xs text-slate-300 font-sans">
              <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Total Free Requests:</span>
                <span className="font-mono text-slate-100">{(monthlyInferenceRequests / 1000000).toFixed(1)} Million</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Monthly Model API Cost:</span>
                <span className="font-mono text-red-400/90 font-semibold">-${monthlyComputeExpense.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Infra Host & Storage:</span>
                <span className="font-mono text-red-500/80">-${monthlyBandwidthAndStaging.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-900 pb-1.5 text-xs">
                <span className="text-slate-400 font-semibold">Total Hardware Cost:</span>
                <span className="font-mono text-red-450 font-bold">-${totalOperatingCosts.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
              </div>

              {/* Revenues Lines */}
              <div className="flex justify-between items-center border-b border-slate-900 pb-1.5 pt-2">
                <span className="text-slate-400">Premium Upgrade Revenue:</span>
                <span className="font-mono text-emerald-400">+${monthlySubscriptionRev.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-900 pb-1.5">
                <span className="text-slate-400">Ethical Sponsor Placements:</span>
                <span className="font-mono text-emerald-400">+${monthlyAdRev.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-950 pb-1.5">
                <span className="text-slate-400">Business B2B Licensing:</span>
                <span className="font-mono text-emerald-400">+${monthlyEnterpriseRev.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3.5 pt-4 border-t border-slate-900">
            {/* Net calculations */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-900 text-center">
                <span className="text-[9px] text-slate-500 uppercase font-mono block font-bold">Net Cash Balance</span>
                <span className={`text-sm font-extrabold font-mono ${netCashMargin >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {netCashMargin >= 0 ? "+" : ""}${netCashMargin.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </span>
              </div>
              <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-900 text-center">
                <span className="text-[9px] text-slate-500 uppercase font-mono block font-bold">Inference Cost / User</span>
                <span className="text-sm font-semibold text-slate-300 font-mono">
                  ${((totalOperatingCosts) / monthlyActiveUsers).toFixed(3)}
                </span>
              </div>
            </div>

            {/* Sustainability Rating Alert Badge */}
            <div className={`p-3 border rounded-xl flex items-center justify-between text-xs ${gradeColor}`}>
              <div>
                <span className="block font-mono text-[9px] uppercase text-slate-500 font-bold leading-none mb-0.5">Viability Grade</span>
                <span className="font-bold">{grade}</span>
              </div>
              <div className="text-right">
                <span className="block font-mono text-[9px] uppercase text-slate-500 font-bold leading-none mb-0.5">Net Margin</span>
                <span className="font-mono font-bold">{marginPercentage.toFixed(1)}%</span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* RESEARCH BASIS SUMMARY */}
      <div className="bg-[#141417] border border-slate-850 rounded-2xl p-5 space-y-3.5">
        <h3 className="text-xs font-mono text-violet-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-violet-400" />
          <span>Research Synthesis: Why this maintains high quality UX</span>
        </h3>
        
        <p className="text-xs text-slate-350 leading-relaxed font-light">
          Unlike common AI services that quickly degrade or restrict free-tier response tokens (forcing aggressive user throttling), the OmniSynth model uses a **heterogeneous proxy infrastructure**. By using the highly cost-efficient **Gemini 3.5 Flash** models (which are priced at a fractional cost of GPT-4o) as our primary consolidation coordinator, our hardware expenses remain extremely scalable.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
          <div className="p-3.5 rounded-xl bg-slate-900/30 border border-slate-850 space-y-1">
            <span className="font-bold text-slate-100 block">Pro-Developer Harmony</span>
            <p className="text-slate-400 leading-normal font-light">
              Free users lose zero core features. They receive unlimited directory optimizations and complete VS Code bridges. They are never locked out of testing custom parameters.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/30 border border-slate-850 space-y-1">
            <span className="font-bold text-slate-100 block">Behavioral Privacy Guard</span>
            <p className="text-slate-400 leading-normal font-light">
              Our sponsorships are completely privacy-observant. There are no tracking scripts, cookies, or database logs sent to advertisers, conserving local security sandboxes.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
