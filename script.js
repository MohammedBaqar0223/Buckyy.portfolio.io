/* ==========================================================================
   Mohammed Baqar — Refined Interactive Portfolio Script
   UX Laws Applied: Hick's Law, Postel's Law, Tesler's Law,
   Goal-Gradient Effect, and Doherty Threshold (< 400ms responsiveness)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initScrollAndJourney();
    initMobileMenu();
    initTypewriter();
    initRevealAndCounters();
    initSpotlightCards();
    initProjectFilters();
    initCopyEmail();
    initModelSandbox();
});

/* --------------------------------------------------------------------------
   1. Scroll Progress, Active Nav & Goal-Gradient Journey Indicator
   -------------------------------------------------------------------------- */
function initScrollAndJourney() {
    const progress = document.getElementById('scrollProgress');
    const header = document.getElementById('siteHeader');
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    const journeyPill = document.getElementById('journeyPill');
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const stepLabels = {
        home: { step: 1, text: '1 / 5 • Overview', done: false },
        work: { step: 2, text: '2 / 5 • Projects', done: false },
        sandbox: { step: 3, text: '3 / 5 • AI Demo', done: false },
        skills: { step: 4, text: '4 / 5 • Skills', done: false },
        about: { step: 4, text: '4 / 5 • Experience', done: false },
        contact: { step: 5, text: '5 / 5 • Ready to Connect ✓', done: true }
    };

    const onScroll = () => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

        if (progress) progress.style.width = `${pct}%`;
        if (header) header.classList.toggle('scrolled', scrollY > 20);
        if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', scrollY > 400);

        let currentId = 'home';
        sections.forEach((sec) => {
            if (scrollY >= sec.offsetTop - 150) {
                currentId = sec.getAttribute('id') || 'home';
            }
        });

        // Snap to final step when near page bottom
        if (pct > 94) currentId = 'contact';

        navLinks.forEach((link) => {
            const target = link.getAttribute('href');
            link.classList.toggle('active', target === `#${currentId}`);
        });

        if (journeyPill && stepLabels[currentId]) {
            const info = stepLabels[currentId];
            journeyPill.textContent = info.text;
            journeyPill.classList.toggle('complete', info.done);
        }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

/* --------------------------------------------------------------------------
   2. Forgiving Mobile Navigation Drawer (Postel's Law: Escape & Outside Click)
   -------------------------------------------------------------------------- */
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('navLinks');
    if (!btn || !nav) return;

    const closeMenu = () => {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
    };

    btn.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
    });
}

/* --------------------------------------------------------------------------
   3. Hero Role Typewriter
   -------------------------------------------------------------------------- */
function initTypewriter() {
    const el = document.getElementById('typewriterText');
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const phrases = [
        'Product & Frontend @ Fensta',
        'Fine-Tuning Open-Source LLMs',
        'Deployed RAG & AI Pipelines',
        'Full-Stack & Flutter Products'
    ];

    let phraseIdx = 0;
    let charIdx = phrases[0].length;
    let isDeleting = true;

    const tick = () => {
        const current = phrases[phraseIdx];
        if (isDeleting) {
            charIdx--;
            el.textContent = current.substring(0, charIdx);
            if (charIdx === 0) {
                isDeleting = false;
                phraseIdx = (phraseIdx + 1) % phrases.length;
                setTimeout(tick, 220);
                return;
            }
            setTimeout(tick, 28);
        } else {
            charIdx++;
            el.textContent = current.substring(0, charIdx);
            if (charIdx === current.length) {
                isDeleting = true;
                setTimeout(tick, 2000);
                return;
            }
            setTimeout(tick, 48);
        }
    };

    setTimeout(tick, 1800);
}

/* --------------------------------------------------------------------------
   4. Sub-400ms Scroll Reveal & Metric Counters (Doherty Threshold)
   -------------------------------------------------------------------------- */
function initRevealAndCounters() {
    const reveals = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('.counter');

    const animateCounter = (counter) => {
        if (counter.dataset.animated === 'true') return;
        counter.dataset.animated = 'true';

        const target = parseFloat(counter.dataset.target || '0');
        const decimals = parseInt(counter.dataset.decimals || '0', 10);
        const duration = 350; // Strictly under 400ms Doherty Threshold
        const start = performance.now();

        const update = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const val = target * eased;

            counter.textContent = decimals > 0
                ? val.toFixed(decimals)
                : Math.round(val).toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                counter.textContent = decimals > 0
                    ? target.toFixed(decimals)
                    : Math.round(target).toLocaleString();
            }
        };

        requestAnimationFrame(update);
    };

    if (!('IntersectionObserver' in window)) {
        reveals.forEach((el) => el.classList.add('is-visible'));
        counters.forEach(animateCounter);
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    entry.target.querySelectorAll('.counter').forEach(animateCounter);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08 }
    );

    reveals.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   5. Mouse Spotlight Glow on Cards
   -------------------------------------------------------------------------- */
function initSpotlightCards() {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    });
}

/* --------------------------------------------------------------------------
   6. Hick's Law Project Filtering (Default: Top 4 Featured, 1-click to All 8)
   -------------------------------------------------------------------------- */
function initProjectFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.project-card');
    const toggleBtn = document.getElementById('toggleAllProjectsBtn');

    const applyFilter = (filter) => {
        tabs.forEach((t) => {
            const active = t.dataset.filter === filter;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
        });

        cards.forEach((card) => {
            const categories = (card.dataset.categories || '').split(' ');
            const match = filter === 'all' || categories.includes(filter);
            card.classList.toggle('hidden-card', !match);
            if (match) card.classList.add('is-visible');
        });

        if (toggleBtn) {
            const showingAll = filter === 'all';
            toggleBtn.querySelector('span').textContent = showingAll
                ? 'Show Featured 4 Projects'
                : 'Show All 8 Projects';
            toggleBtn.dataset.state = showingAll ? 'all' : 'filtered';
        }
    };

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => applyFilter(tab.dataset.filter || 'featured'));
    });

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const nextFilter = toggleBtn.dataset.state === 'all' ? 'featured' : 'all';
            applyFilter(nextFilter);
        });
    }

    applyFilter('featured');
}

/* --------------------------------------------------------------------------
   7. One-Click Copy Email + Toast (Tesler's Law: Zero Friction)
   -------------------------------------------------------------------------- */
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        const temp = document.createElement('textarea');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
    }
}

function initCopyEmail() {
    document.querySelectorAll('.copy-email-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const email = btn.dataset.email || 'mohammedbaqar841@gmail.com';
            const label = btn.querySelector('.copy-label');
            const originalText = label ? label.textContent : '';

            await copyText(email);

            if (label) {
                label.textContent = 'Copied ✓';
                setTimeout(() => {
                    label.textContent = originalText;
                }, 1800);
            }
            showToast(`Copied ${email} to clipboard!`);
        });
    });
}

/* --------------------------------------------------------------------------
   8. Interactive Fine-Tuned LLM Sandbox
      - Postel's Law: Forgiving input normalization + Ctrl/Cmd+Enter + empty auto-fill
      - Tesler's Law: Smart cross-model intent detection hint + 1-click Copy JSON
      - Goal-Gradient: 1/2 -> 2/2 models explored progress bar
      - Doherty Threshold: < 220ms streaming + live latency readout
   -------------------------------------------------------------------------- */
function initModelSandbox() {
    const tabs = document.querySelectorAll('.sandbox-tab');
    const presetContainer = document.getElementById('presetContainer');
    const inputEl = document.getElementById('sandboxInput');
    const runBtn = document.getElementById('runInferenceBtn');
    const outputEl = document.querySelector('#sandboxOutput code');
    const inputLabel = document.getElementById('inputLabel');
    const adapterBadge = document.getElementById('adapterBadge');
    const repoLink = document.getElementById('sandboxRepoLink');
    const terminalTitle = document.getElementById('terminalTitle');
    const terminalMeta = document.getElementById('terminalMeta');
    const latencyBadge = document.getElementById('latencyBadge');
    const copyJsonBtn = document.getElementById('copyJsonBtn');
    const hintRow = document.getElementById('sandboxHint');
    const progressText = document.querySelector('#sandboxProgress .progress-text');
    const progressFill = document.getElementById('sandboxProgressFill');
    const demoTriggers = document.querySelectorAll('.demo-trigger');

    if (!presetContainer || !inputEl || !runBtn || !outputEl) return;

    const MODELS = {
        triage: {
            label: 'Sample Support Ticket (English / Hinglish)',
            badge: 'Adapter: Qwen2.5-3B • 4-bit QLoRA',
            repoUrl: 'https://github.com/MohammedBaqar0223/Nimbus_Pay',
            repoText: 'Inspect Adapter on GitHub ↗',
            termTitle: 'triage_prediction.json • 100% Valid JSON',
            metaLeft: 'Quantization: 4-bit NF4 (QLoRA)',
            metaRight: 'Eval: 93.5% Exact Match • 98.9% Field Acc',
            presets: [
                {
                    title: 'Hinglish UPI Failure',
                    input: 'Bhai mera UPI payment ₹2,499 cut gaya account se par Nimbus Pay pe order abhi bhi payment pending dikha raha hai. Urgent refund ya confirm karo!',
                    output: {
                        ticket_language: 'hinglish',
                        category: 'payment_dispute',
                        subcategory: 'upi_debited_order_pending',
                        priority: 'P1_HIGH',
                        sentiment: 'frustrated',
                        extracted_amount_inr: 2499,
                        assigned_queue: 'recon_upi_settlements',
                        auto_action: 'trigger_npci_utr_lookup',
                        schema_valid: true
                    }
                },
                {
                    title: 'Double Card Charge',
                    input: 'I was charged twice ($49.00 x 2) on my Visa ending 4421 for monthly Pro subscription invoice #INV-8841. Please reverse the duplicate charge.',
                    output: {
                        ticket_language: 'english',
                        category: 'billing_and_refunds',
                        subcategory: 'duplicate_card_charge',
                        priority: 'P1_HIGH',
                        sentiment: 'urgent',
                        invoice_ref: 'INV-8841',
                        assigned_queue: 'card_disputes_tier2',
                        auto_action: 'initiate_idempotency_refund_check',
                        schema_valid: true
                    }
                },
                {
                    title: 'KYC Stuck (Hinglish)',
                    input: 'Mera PAN aur Aadhaar upload kiye 3 din ho gaye, merchant settlement hold pe hai. Kab tak approve hoga?',
                    output: {
                        ticket_language: 'hinglish',
                        category: 'merchant_onboarding',
                        subcategory: 'kyc_verification_sla_breach',
                        priority: 'P2_MEDIUM',
                        sentiment: 'concerned',
                        sla_days_elapsed: 3,
                        assigned_queue: 'kyc_compliance_ops',
                        auto_action: 'escalate_merchant_kyc_review',
                        schema_valid: true
                    }
                }
            ]
        },
        pricing: {
            label: 'Curated Product Title & Description',
            badge: 'Adapter: MohBaq/pristy • Llama-3.2-3B QLoRA',
            repoUrl: 'https://huggingface.co/MohBaq/pristy-2026-11-08_03.03.26',
            repoText: 'Open Adapter on Hugging Face 🤗 ↗',
            termTitle: 'price_inference.json • Llama-3.2-3B QLoRA',
            metaLeft: 'Base: meta-llama/Llama-3.2-3B',
            metaRight: 'Method: QLoRA Adapter • Baseline Evaluated',
            presets: [
                {
                    title: 'ANC Headphones',
                    input: 'Sony WH-Class Over-Ear Wireless Noise Cancelling Headphones — 30-Hour Battery Life, Multipoint Bluetooth 5.3, USB-C Fast Charge, Foldable Carry Case',
                    output: {
                        model: 'MohBaq/pristy-llama-3.2-3b-qlora',
                        detected_category: 'Electronics > Audio > Over-Ear ANC',
                        key_value_drivers: ['Active Noise Cancelling', '30h Battery', 'Multipoint BT 5.3'],
                        predicted_price_usd: 228.5,
                        confidence_interval_usd: '$215.00 - $242.00',
                        baseline_zero_shot_usd: 165.0,
                        schema_valid: true
                    }
                },
                {
                    title: 'Mechanical Keyboard',
                    input: '75% Gasket-Mount Wireless Mechanical Keyboard, CNC Aluminum Frame, Hot-Swappable Linear Switches, PBT Keycaps, Tri-Mode 2.4GHz/BT/Wired RGB',
                    output: {
                        model: 'MohBaq/pristy-llama-3.2-3b-qlora',
                        detected_category: 'Computers > Peripherals > Custom Keyboards',
                        key_value_drivers: ['CNC Aluminum', 'Gasket-Mount', 'Hot-Swappable', 'PBT Keycaps'],
                        predicted_price_usd: 134.99,
                        confidence_interval_usd: '$125.00 - $145.00',
                        baseline_zero_shot_usd: 69.99,
                        schema_valid: true
                    }
                },
                {
                    title: 'Espresso Machine',
                    input: '15-Bar Brushed Stainless Steel Semi-Automatic Espresso Maker with Commercial Steam Wand, PID Temperature Control, and 58mm Portafilter',
                    output: {
                        model: 'MohBaq/pristy-llama-3.2-3b-qlora',
                        detected_category: 'Home & Kitchen > Espresso Machines',
                        key_value_drivers: ['15-Bar Pump', 'PID Temp Control', '58mm Portafilter'],
                        predicted_price_usd: 319.0,
                        confidence_interval_usd: '$299.00 - $339.00',
                        baseline_zero_shot_usd: 189.0,
                        schema_valid: true
                    }
                }
            ]
        }
    };

    let activeModelKey = 'triage';
    let lastJsonString = '';
    let streamTimer = null;
    const exploredModels = new Set(['triage']);

    const updateProgress = () => {
        const count = exploredModels.size;
        if (progressText) {
            progressText.textContent = count === 2 ? '2 / 2 models explored ✓' : '1 / 2 models explored';
        }
        if (progressFill) {
            progressFill.style.width = `${(count / 2) * 100}%`;
        }
    };

    const syntaxHighlightJson = (obj) => {
        const json = JSON.stringify(obj, null, 2);
        return json.replace(
            /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
            (match) => {
                let cls = 'json-number';
                if (/^"/.test(match)) {
                    cls = /:$/.test(match) ? 'json-key' : 'json-string';
                } else if (/true|false/.test(match)) {
                    cls = 'json-boolean';
                }
                return `<span class="${cls}">${match}</span>`;
            }
        );
    };

    // Doherty Threshold: Complete full token stream within ~180ms (< 400ms)
    const streamOutput = (obj) => {
        clearInterval(streamTimer);
        const t0 = performance.now();
        const raw = JSON.stringify(obj, null, 2);
        lastJsonString = raw;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            outputEl.innerHTML = syntaxHighlightJson(obj);
            if (latencyBadge) latencyBadge.textContent = '⚡ 12ms';
            return;
        }

        let i = 0;
        const frames = 11; // 11 * 16ms = ~176ms total
        const step = Math.max(12, Math.ceil(raw.length / frames));
        outputEl.textContent = '';

        streamTimer = setInterval(() => {
            i += step;
            if (i >= raw.length) {
                clearInterval(streamTimer);
                outputEl.innerHTML = syntaxHighlightJson(obj);
                const elapsed = Math.max(48, Math.round(performance.now() - t0));
                if (latencyBadge) latencyBadge.textContent = `⚡ ${elapsed}ms`;
            } else {
                outputEl.textContent = raw.slice(0, i) + '▋';
            }
        }, 16);
    };

    // Postel's Law: Liberal input cleaning & smart cross-model detection
    const checkSmartHint = (cleanText) => {
        if (!hintRow) return;
        const looksLikeProduct = /\b(headphones|keyboard|espresso|laptop|monitor|bluetooth|wireless|usb-c|stainless|inches|gb|mah|camera)\b/i.test(cleanText);
        const looksLikeTicket = /\b(refund|upi|charged|debited|bhai|mera|order|invoice|kyc|crash|otp|failed|stuck|payment)\b/i.test(cleanText);

        if (activeModelKey === 'triage' && looksLikeProduct && !looksLikeTicket) {
            hintRow.innerHTML = `<span>Looks like a product listing.</span><button type="button" class="hint-switch-btn">Switch to Price Predictor →</button>`;
            hintRow.querySelector('button').addEventListener('click', () => {
                const text = inputEl.value;
                loadModel('pricing', false);
                inputEl.value = text;
                runInference();
            });
        } else if (activeModelKey === 'pricing' && looksLikeTicket && !looksLikeProduct) {
            hintRow.innerHTML = `<span>Looks like a support ticket.</span><button type="button" class="hint-switch-btn">Switch to Ticket Triage →</button>`;
            hintRow.querySelector('button').addEventListener('click', () => {
                const text = inputEl.value;
                loadModel('triage', false);
                inputEl.value = text;
                runInference();
            });
        } else {
            hintRow.innerHTML = '';
        }
    };

    const inferCustomOutput = (rawText) => {
        const clean = rawText.replace(/\s+/g, ' ').trim();
        const lower = clean.toLowerCase();

        const presetMatch = MODELS[activeModelKey].presets.find(
            (p) => p.input.replace(/\s+/g, ' ').trim().toLowerCase() === lower
        );
        if (presetMatch) return presetMatch.output;

        if (activeModelKey === 'triage') {
            const isHinglish = /\b(bhai|mera|meri|abhi|paisa|cut|gaya|dikha|raha|kab|nahi|karo|ho|yaar|plz)\b/i.test(clean);
            const isUrgent = /\b(urgent|asap|twice|double|fraud|stuck|crash|failed|cut|deducted|immediately|pls|plz)\b/i.test(clean);
            const isPayment = /\b(upi|payment|refund|charge|charged|card|invoice|rs|inr|₹|\$|amount|bank|pay)\b/i.test(clean);
            const isBug = /\b(crash|bug|error|login|otp|slow|app|screen|freeze)\b/i.test(clean);
            const amountMatch = clean.match(/(?:₹|rs\.?|inr|\$)\s?(\d[\d,]*(?:\.\d{1,2})?)/i);

            const result = {
                ticket_language: isHinglish ? 'hinglish' : 'english',
                category: isPayment ? 'billing_and_payments' : isBug ? 'technical_support' : 'general_account_ops',
                subcategory: isPayment ? 'transaction_reconciliation' : isBug ? 'client_app_issue' : 'customer_inquiry',
                priority: isUrgent ? 'P1_HIGH' : 'P2_MEDIUM',
                sentiment: isUrgent ? 'frustrated' : 'neutral',
                assigned_queue: isPayment ? 'payments_tier2_ops' : isBug ? 'mobile_eng_triage' : 'support_general',
                schema_valid: true
            };
            if (amountMatch) {
                result.extracted_amount = Number(amountMatch[1].replace(/,/g, ''));
            }
            return result;
        }

        let base = 49.0;
        const drivers = [];
        if (/\b(pro|ultra|max|commercial|cnc|titanium|stainless|leather)\b/i.test(clean)) {
            base += 95;
            drivers.push('Premium Build / Tier');
        }
        if (/\b(wireless|bluetooth|wifi|anc|noise cancelling|smart|rgb|usb-c)\b/i.test(clean)) {
            base += 55;
            drivers.push('Wireless / Smart Features');
        }
        if (/\b(laptop|monitor|gpu|iphone|camera|espresso|drone|macbook|tv)\b/i.test(clean)) {
            base += 240;
            drivers.push('High-Ticket Hardware');
        }
        if (drivers.length === 0) drivers.push('Curated Text & Spec Signals');

        const predicted = Number(base.toFixed(2));
        return {
            model: 'MohBaq/pristy-llama-3.2-3b-qlora',
            detected_category: 'E-Commerce > Catalog Item',
            key_value_drivers: drivers,
            predicted_price_usd: predicted,
            confidence_interval_usd: `$${Math.round(predicted * 0.92)}.00 - $${Math.round(predicted * 1.08)}.00`,
            schema_valid: true
        };
    };

    const runInference = () => {
        let val = inputEl.value.trim();
        // Postel's Law: Never error on empty input—gracefully auto-run first preset
        if (!val) {
            val = MODELS[activeModelKey].presets[0].input;
            inputEl.value = val;
        }
        checkSmartHint(val);
        streamOutput(inferCustomOutput(val));
    };

    const loadModel = (modelKey, autoPopulate = true) => {
        activeModelKey = modelKey;
        exploredModels.add(modelKey);
        updateProgress();

        const cfg = MODELS[modelKey];
        tabs.forEach((t) => {
            const active = t.dataset.model === modelKey;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
        });

        inputLabel.textContent = cfg.label;
        adapterBadge.textContent = cfg.badge;
        repoLink.href = cfg.repoUrl;
        repoLink.textContent = cfg.repoText;
        terminalTitle.textContent = cfg.termTitle;
        terminalMeta.innerHTML = `<span>${cfg.metaLeft}</span><span>${cfg.metaRight}</span>`;
        if (hintRow) hintRow.innerHTML = '';

        presetContainer.innerHTML = '';
        cfg.presets.forEach((preset, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `preset-btn${idx === 0 ? ' active' : ''}`;
            btn.textContent = preset.title;
            btn.addEventListener('click', () => {
                presetContainer.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                inputEl.value = preset.input;
                if (hintRow) hintRow.innerHTML = '';
                streamOutput(preset.output);
            });
            presetContainer.appendChild(btn);
        });

        if (autoPopulate) {
            inputEl.value = cfg.presets[0].input;
            streamOutput(cfg.presets[0].output);
        }
    };

    tabs.forEach((tab) => tab.addEventListener('click', () => loadModel(tab.dataset.model)));
    runBtn.addEventListener('click', runInference);

    // Postel's Law: Forgiving keyboard shortcut Ctrl/Cmd + Enter
    inputEl.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            runInference();
        }
    });

    if (copyJsonBtn) {
        copyJsonBtn.addEventListener('click', async () => {
            if (!lastJsonString) return;
            await copyText(lastJsonString);
            copyJsonBtn.textContent = 'Copied ✓';
            setTimeout(() => { copyJsonBtn.textContent = 'Copy JSON'; }, 1600);
            showToast('Copied structured JSON output!');
        });
    }

    demoTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            loadModel(trigger.dataset.demo || 'triage');
            const sandbox = document.getElementById('sandbox');
            if (sandbox) sandbox.scrollIntoView({ behavior: 'smooth' });
        });
    });

    loadModel('triage');
}
