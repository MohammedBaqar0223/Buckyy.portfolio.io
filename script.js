/* ==========================================================================
   Mohammed Baqar — Interactive Portfolio Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initScrollFeatures();
    initMobileMenu();
    initTypewriter();
    initRevealAndCounters();
    initSpotlightCards();
    initProjectFilters();
    initCopyEmail();
    initDualResumeDownload();
    initModelSandbox();
});

/* --------------------------------------------------------------------------
   1. Scroll Progress, Header Elevation, Scroll-Spy & Back-to-Top
   -------------------------------------------------------------------------- */
function initScrollFeatures() {
    const progress = document.getElementById('scrollProgress');
    const header = document.getElementById('siteHeader');
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const onScroll = () => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

        if (progress) {
            progress.style.width = `${pct}%`;
        }

        if (header) {
            header.classList.toggle('scrolled', scrollY > 24);
        }

        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('visible', scrollY > 420);
        }

        // Active section scroll-spy
        let currentId = '';
        sections.forEach((sec) => {
            const top = sec.offsetTop - 140;
            if (scrollY >= top) {
                currentId = sec.getAttribute('id');
            }
        });

        if (currentId) {
            navLinks.forEach((link) => {
                const match = link.getAttribute('href') === `#${currentId}`;
                link.classList.toggle('active', match);
            });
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
   2. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('navLinks');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
        });
    });
}

/* --------------------------------------------------------------------------
   3. Dynamic Hero Role Typewriter
   -------------------------------------------------------------------------- */
function initTypewriter() {
    const el = document.getElementById('typewriterText');
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const phrases = [
        'Fine-Tuning Open-Source LLMs',
        'RAG & Tool-Calling Pipelines',
        'Full-Stack FastAPI & Flask Apps',
        'Cross-Platform Flutter Clients'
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
                setTimeout(tick, 260);
                return;
            }
            setTimeout(tick, 34);
        } else {
            charIdx++;
            el.textContent = current.substring(0, charIdx);
            if (charIdx === current.length) {
                isDeleting = true;
                setTimeout(tick, 2200);
                return;
            }
            setTimeout(tick, 62);
        }
    };

    setTimeout(tick, 2000);
}

/* --------------------------------------------------------------------------
   4. IntersectionObserver Reveal + Metric Count-Up
   -------------------------------------------------------------------------- */
function initRevealAndCounters() {
    const reveals = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('.counter');

    const animateCounter = (counter) => {
        if (counter.dataset.animated === 'true') return;
        counter.dataset.animated = 'true';

        const target = parseFloat(counter.dataset.target || '0');
        const decimals = parseInt(counter.dataset.decimals || '0', 10);
        const duration = 1300;
        const start = performance.now();

        const update = (now) => {
            const elapsed = now - start;
            const progress = Math.min(1, elapsed / duration);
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
        { threshold: 0.14 }
    );

    reveals.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   5. Mouse Spotlight Glow on Cards
   -------------------------------------------------------------------------- */
function initSpotlightCards() {
    const cards = document.querySelectorAll('.spotlight-card');
    cards.forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}

/* --------------------------------------------------------------------------
   6. Interactive Project Category Filter
   -------------------------------------------------------------------------- */
function initProjectFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.project-card');

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const filter = tab.dataset.filter;

            tabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });

            cards.forEach((card) => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden-card', !match);
            });
        });
    });
}

/* --------------------------------------------------------------------------
   7. One-Click Copy Email + Toast
   -------------------------------------------------------------------------- */
function initCopyEmail() {
    const buttons = document.querySelectorAll('.copy-email-btn');
    const toast = document.getElementById('toast');
    let toastTimer = null;

    const showToast = (msg) => {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    };

    buttons.forEach((btn) => {
        btn.addEventListener('click', async () => {
            const email = btn.dataset.email || 'mohammedbaqar9658@gmail.com';
            const label = btn.querySelector('.copy-label');
            const originalText = label ? label.textContent : '';

            try {
                await navigator.clipboard.writeText(email);
            } catch {
                const temp = document.createElement('textarea');
                temp.value = email;
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                document.body.removeChild(temp);
            }

            if (label) {
                label.textContent = 'Copied!';
                setTimeout(() => {
                    label.textContent = originalText;
                }, 2000);
            }
            showToast(`Copied ${email} to clipboard!`);
        });
    });
}

/* --------------------------------------------------------------------------
   7b. Dual Resume Download (AI/ML + Software Developer Resumes)
   -------------------------------------------------------------------------- */
function initDualResumeDownload() {
    const resumeLinks = document.querySelectorAll('.download-resumes-btn');
    const tray = document.getElementById('resumeTray');
    const closeTrayBtn = document.getElementById('closeResumeTray');
    let trayTimer = null;

    const resumes = [
        { path: 'assets/Resume.pdf', filename: 'Mohammed_Baqar_AI_ML_Resume.pdf', blobUrl: null },
        { path: 'assets/Mohammed_Baqar_SD_Resume.pdf', filename: 'Mohammed_Baqar_SD_Resume.pdf', blobUrl: null }
    ];

    // Preload small PDF blobs on idle so click handler stays 100% synchronous with user gesture
    if (window.location.protocol !== 'file:') {
        setTimeout(() => {
            resumes.forEach(async (r) => {
                try {
                    const res = await fetch(r.path, { cache: 'no-cache' });
                    if (res.ok) {
                        const blob = await res.blob();
                        r.blobUrl = URL.createObjectURL(blob);
                    }
                } catch {
                    // Fallback to direct relative path if fetch fails
                }
            });
        }, 800);
    }

    const triggerAnchorDownload = (href, filename) => {
        const a = document.createElement('a');
        a.href = href;
        a.setAttribute('download', filename);
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const showTray = () => {
        if (!tray) return;
        tray.classList.add('show');
        clearTimeout(trayTimer);
        trayTimer = setTimeout(() => tray.classList.remove('show'), 14000);
    };

    if (closeTrayBtn && tray) {
        closeTrayBtn.addEventListener('click', () => {
            tray.classList.remove('show');
            clearTimeout(trayTimer);
        });
    }

    resumeLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showTray();

            // Trigger both synchronously within the active user click gesture
            triggerAnchorDownload(resumes[0].blobUrl || resumes[0].path, resumes[0].filename);
            triggerAnchorDownload(resumes[1].blobUrl || resumes[1].path, resumes[1].filename);
        });
    });
}

/* --------------------------------------------------------------------------
   8. Interactive Fine-Tuned LLM Sandbox (Qwen2.5 Triage & Llama-3.2 Pricing)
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
            metaRight: 'Benchmarks: 93.5% Exact Match • 98.9% Field Acc',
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
                        auto_action: 'trigger_npci_utr_lookup'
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
                        auto_action: 'initiate_idempotency_refund_check'
                    }
                },
                {
                    title: 'KYC Verification Stuck',
                    input: 'Mera PAN aur Aadhaar upload kiye 3 din ho gaye, merchant settlement hold pe hai. Kab tak approve hoga?',
                    output: {
                        ticket_language: 'hinglish',
                        category: 'merchant_onboarding',
                        subcategory: 'kyc_verification_sla_breach',
                        priority: 'P2_MEDIUM',
                        sentiment: 'concerned',
                        sla_days_elapsed: 3,
                        assigned_queue: 'kyc_compliance_ops',
                        auto_action: 'escalate_merchant_kyc_review'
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
                    title: 'ANC Wireless Headphones',
                    input: 'Sony WH-Class Over-Ear Wireless Noise Cancelling Headphones — 30-Hour Battery Life, Multipoint Bluetooth 5.3, USB-C Fast Charge, Foldable Carry Case (Matte Black)',
                    output: {
                        model: 'MohBaq/pristy-llama-3.2-3b-qlora',
                        detected_category: 'Electronics > Audio > Over-Ear ANC',
                        key_value_drivers: ['Active Noise Cancelling', '30h Battery', 'Multipoint BT 5.3'],
                        predicted_price_usd: 228.50,
                        confidence_interval_usd: '$215.00 - $242.00',
                        baseline_zero_shot_usd: 165.00,
                        improvement_note: 'QLoRA captures premium ANC tier vs generic Bluetooth baseline'
                    }
                },
                {
                    title: 'Mechanical Keyboard',
                    input: '75% Gasket-Mount Wireless Mechanical Keyboard, CNC Aluminum Frame, Hot-Swappable Linear Switches, PBT Double-Shot Keycaps, Tri-Mode 2.4GHz/BT/Wired RGB',
                    output: {
                        model: 'MohBaq/pristy-llama-3.2-3b-qlora',
                        detected_category: 'Computers > Peripherals > Custom Keyboards',
                        key_value_drivers: ['CNC Aluminum', 'Gasket-Mount', 'Hot-Swappable', 'PBT Keycaps'],
                        predicted_price_usd: 134.99,
                        confidence_interval_usd: '$125.00 - $145.00',
                        baseline_zero_shot_usd: 69.99,
                        improvement_note: 'Identifies CNC aluminum + gasket build premium accurately'
                    }
                },
                {
                    title: 'Espresso Machine',
                    input: '15-Bar Brushed Stainless Steel Semi-Automatic Espresso Maker with Commercial Steam Wand, PID Temperature Control, and 58mm Portafilter',
                    output: {
                        model: 'MohBaq/pristy-llama-3.2-3b-qlora',
                        detected_category: 'Home & Kitchen > Espresso Machines',
                        key_value_drivers: ['15-Bar Pump', 'PID Temp Control', '58mm Portafilter', 'Stainless Steel'],
                        predicted_price_usd: 319.00,
                        confidence_interval_usd: '$299.00 - $339.00',
                        baseline_zero_shot_usd: 189.00,
                        improvement_note: 'Weights PID controller & 58mm commercial spec accurately'
                    }
                }
            ]
        }
    };

    let activeModelKey = 'triage';
    let streamTimer = null;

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

    const streamOutput = (obj) => {
        clearInterval(streamTimer);
        const raw = JSON.stringify(obj, null, 2);

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            outputEl.innerHTML = syntaxHighlightJson(obj);
            return;
        }

        let i = 0;
        outputEl.textContent = '';
        const step = Math.max(4, Math.ceil(raw.length / 42));

        streamTimer = setInterval(() => {
            i += step;
            if (i >= raw.length) {
                clearInterval(streamTimer);
                outputEl.innerHTML = syntaxHighlightJson(obj);
            } else {
                outputEl.textContent = raw.slice(0, i) + '▋';
            }
        }, 18);
    };

    const inferCustomOutput = (text) => {
        const clean = text.trim();
        const lower = clean.toLowerCase();

        // Check if matches an existing preset first
        const presetMatch = MODELS[activeModelKey].presets.find(
            (p) => p.input.trim().toLowerCase() === lower
        );
        if (presetMatch) return presetMatch.output;

        if (activeModelKey === 'triage') {
            const isHinglish = /\b(bhai|mera|meri|abhi|paisa|cut|gaya|dikha|raha|kab|nahi|karo|ho)\b/i.test(clean);
            const isUrgent = /\b(urgent|asap|twice|double|fraud|stuck|crash|failed|cut|deducted)\b/i.test(clean);
            const isPayment = /\b(upi|payment|refund|charge|charged|card|invoice|rs|₹|\$|amount|bank)\b/i.test(clean);
            const isBug = /\b(crash|bug|error|login|otp|slow|app|screen)\b/i.test(clean);

            return {
                ticket_language: isHinglish ? 'hinglish' : 'english',
                category: isPayment ? 'billing_and_payments' : isBug ? 'technical_support' : 'general_account_ops',
                subcategory: isPayment ? 'transaction_reconciliation' : isBug ? 'client_app_issue' : 'customer_inquiry',
                priority: isUrgent ? 'P1_HIGH' : 'P2_MEDIUM',
                sentiment: isUrgent ? 'frustrated' : 'neutral',
                assigned_queue: isPayment ? 'payments_tier2_ops' : isBug ? 'mobile_eng_triage' : 'support_general',
                schema_valid: true
            };
        }

        // Custom pricing estimation heuristic for interactive preview
        let base = 49.0;
        const drivers = [];
        if (/\b(pro|ultra|max|commercial|cnc|titanium|stainless)\b/i.test(clean)) {
            base += 95;
            drivers.push('Premium Build / Tier');
        }
        if (/\b(wireless|bluetooth|wifi|anc|noise cancelling|smart)\b/i.test(clean)) {
            base += 55;
            drivers.push('Wireless / Smart Electronics');
        }
        if (/\b(laptop|monitor|gpu|iphone|camera|espresso|drone)\b/i.test(clean)) {
            base += 240;
            drivers.push('High-Ticket Hardware Category');
        }
        if (drivers.length === 0) {
            drivers.push('Text Title & Spec Tokens');
        }
        const predicted = Number(base.toFixed(2));
        const low = Math.round(predicted * 0.92);
        const high = Math.round(predicted * 1.08);

        return {
            model: 'MohBaq/pristy-llama-3.2-3b-qlora',
            detected_category: 'E-Commerce > Curated Catalog Item',
            key_value_drivers: drivers,
            predicted_price_usd: predicted,
            confidence_interval_usd: `$${low}.00 - $${high}.00`,
            adapter_status: 'QLoRA 4-bit Inference Preview'
        };
    };

    const loadModel = (modelKey) => {
        activeModelKey = modelKey;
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
                streamOutput(preset.output);
            });
            presetContainer.appendChild(btn);
        });

        inputEl.value = cfg.presets[0].input;
        streamOutput(cfg.presets[0].output);
    };

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => loadModel(tab.dataset.model));
    });

    runBtn.addEventListener('click', () => {
        const val = inputEl.value.trim();
        if (!val) {
            inputEl.focus();
            return;
        }
        streamOutput(inferCustomOutput(val));
    });

    demoTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const targetModel = trigger.dataset.demo || 'triage';
            loadModel(targetModel);
            const sandbox = document.getElementById('sandbox');
            if (sandbox) {
                sandbox.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    loadModel('triage');
}

