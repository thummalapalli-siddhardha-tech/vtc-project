// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-analytics.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { handleLocationFetch } from "./js/location.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBk6Rl8zvKaxZuLk66DdEqwWzO1r_nCVLo",
    authDomain: "voice-to-command.firebaseapp.com",
    projectId: "voice-to-command",
    storageBucket: "voice-to-command.firebasestorage.app",
    messagingSenderId: "573039057174",
    appId: "1:573039057174:web:0b06b7b90ecb5d32b95837",
    measurementId: "G-KG9RS79D5K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---

    // Sections
    const loginSection = document.getElementById('login-section');
    const homeSection = document.getElementById('home-section');
    const formSection = document.getElementById('form-section');
    const previewSection = document.getElementById('preview-section');
    const userInfoHeader = document.getElementById('user-info-header');

    // Forms & Inputs
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const logoutBtn = document.getElementById('logout-btn');
    const headerUserEmail = document.getElementById('header-user-email');

    const complainantName = document.getElementById('complainant-name');
    const complainantPhone = document.getElementById('complainant-phone');
    const complainantAddress = document.getElementById('complainant-address');
    const authoritySelect = document.getElementById('authority');
    const inputLanguageSelect = document.getElementById('input-language');
    const incidentLocationInput = document.getElementById('incident-location');
    const btnGetLocation = document.getElementById('btn-get-location');
    const btnGetAddress = document.getElementById('btn-get-address');
    const complaintText = document.getElementById('complaint-text');
    const usageLocationInput = document.getElementById('usage-location');

    // Buttons
    const btnNewComplaint = document.getElementById('btn-new-complaint');
    const startRecordBtn = document.getElementById('start-record-btn');
    const recordingIndicator = document.querySelector('.recording-indicator');
    const recordingStatus = document.getElementById('recording-status');
    const previewBtn = document.getElementById('preview-btn');
    const downloadTxtBtn = document.getElementById('download-txt-btn');
    const saveToDbBtn = document.createElement('button'); // Will inject dynamically
    const backToFormBtn = document.getElementById('back-to-form-btn');
    const downloadPdfBtn = document.getElementById('download-pdf-btn');
    const downloadPdfFormBtn = document.getElementById('download-pdf-form-btn');

    // Preview Area
    const complaintDocument = document.getElementById('complaint-document');

    // --- State ---
    let isRecording = false;
    let recognition = null;
    let finalTranscript = '';

    // --- Initialize Speech Recognition ---
    function initSpeechRecognition() {
        if ('webkitSpeechRecognition' in window) {
            recognition = new webkitSpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;

            // Note: recognition.lang is dynamically set in startRecording()

            recognition.onstart = () => {
                isRecording = true;
                startRecordBtn.classList.add('recording');
                recordingIndicator.classList.remove('hidden');
                recordingStatus.classList.remove('hidden');
            };

            recognition.onresult = (event) => {
                let interimTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript + ' ';
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                // Update textarea with both final and current interim
                complaintText.value = finalTranscript + interimTranscript;
            };

            recognition.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                stopRecording();
                alert(`Microphone Error: ${event.error}. Please ensure microphone permissions are granted.`);
            };

            recognition.onend = () => {
                // If it ended automatically (e.g., pause in speaking), and we still want to record, we could restart it.
                // For simplicity, we just stop the UI.
                if (isRecording) {
                    stopRecording();
                }
            };
        } else {
            console.warn("Speech Recognition API not supported in this browser.");
            startRecordBtn.disabled = true;
            startRecordBtn.title = "Voice input not supported in your browser. Please type.";
        }
    }

    function toggleRecording() {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    }

    function startRecording() {
        if (recognition) {
            // Set the language right before starting
            recognition.lang = inputLanguageSelect.value;
            finalTranscript = complaintText.value; // Keep existing text
            recognition.start();
        }
    }

    function stopRecording() {
        if (recognition) {
            recognition.stop();
            isRecording = false;
            startRecordBtn.classList.remove('recording');
            recordingIndicator.classList.add('hidden');
            recordingStatus.classList.add('hidden');
        }
    }

    initSpeechRecognition();

    // --- Navigation Logic ---
    function showSection(sectionToShow) {
        [loginSection, homeSection, formSection, previewSection].forEach(section => {
            section.classList.remove('active');
            // Adding a small timeout allows CSS animation to play smoothly
            setTimeout(() => {
                if (section !== sectionToShow) {
                    section.classList.add('hidden');
                }
            }, 50);
        });

        setTimeout(() => {
            sectionToShow.classList.remove('hidden');
            sectionToShow.classList.add('active');
        }, 50);
    }

    // --- Location Logic ---
    btnGetLocation.addEventListener('click', () => {
        handleLocationFetch(btnGetLocation, incidentLocationInput, false);
    });

    if (btnGetAddress) {
        btnGetAddress.addEventListener('click', () => {
            handleLocationFetch(btnGetAddress, complainantAddress, true);
        });
    }

    // --- Event Listeners ---

    // Login Form Submit
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = emailInput.value;
        if (email) {
            headerUserEmail.textContent = email;
            userInfoHeader.classList.remove('hidden');
            showSection(homeSection);
        }
    });

    // Dashboard Actions
    btnNewComplaint.addEventListener('click', () => {
        showSection(formSection);
    });

    // Logout
    logoutBtn.addEventListener('click', () => {
        emailInput.value = '';
        passwordInput.value = '';
        userInfoHeader.classList.add('hidden');
        showSection(loginSection);

        // Reset form data
        complainantName.value = '';
        complainantPhone.value = '';
        complainantAddress.value = '';
        authoritySelect.value = '';
        incidentLocationInput.value = '';
        complaintText.value = '';
        finalTranscript = '';
    });

    // Microphone Button
    startRecordBtn.addEventListener('click', toggleRecording);

    // Preview Button (Generate Document)
    previewBtn.addEventListener('click', () => {
        // Basic validation
        if (!complainantName.value || !complainantPhone.value || !complainantAddress.value || !authoritySelect.value || !incidentLocationInput.value || !complaintText.value) {
            alert('Please fill in all fields (including location) before previewing.');
            return;
        }

        generateFormalDocument();
        showSection(previewSection);
    });

    // Download Raw Statement (.txt)
    downloadTxtBtn.addEventListener('click', () => {
        const textToDownload = complaintText.value;
        if (!textToDownload.trim()) {
            alert('There is no statement to download yet. Please speak or type your complaint.');
            return;
        }

        try {
            const blob = new Blob([textToDownload], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');

            // Use part of the name if available, otherwise generic
            const namePart = complainantName.value ? complainantName.value.replace(/[^a-z0-9]/gi, '_').toLowerCase() : 'user';

            a.style.display = 'none';
            a.href = url;
            a.download = `statement_${namePart}.txt`;

            document.body.appendChild(a);
            a.click();

            // Cleanup
            setTimeout(() => {
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            }, 500);
        } catch (err) {
            console.error("Statement Download Error: ", err);
            alert("There was an error generating the download file. Please check the console.");
        }
    });

    // Download PDF from Form
    downloadPdfFormBtn.addEventListener('click', () => {
        // Basic validation
        if (!complainantName.value || !complainantPhone.value || !complainantAddress.value || !authoritySelect.value || !incidentLocationInput.value || !complaintText.value) {
            alert('Please fill in all fields before downloading the PDF.');
            return;
        }

        // Generate the document first (it might be hidden but it needs to be populated)
        generateFormalDocument();

        // Use the common PDF generation logic
        triggerPdfDownload(downloadPdfFormBtn);
    });

    // Back to form / Dashboard Navigation
    backToFormBtn.addEventListener('click', () => {
        showSection(formSection);
    });

    // Add a back to dashboard button dynamically if it doesn't exist
    const formHeader = document.querySelector('#form-section .card-header');
    if (formHeader) {
        formHeader.classList.add('flex-between');
        const backToDashBtn = document.createElement('button');
        backToDashBtn.className = 'btn btn-text';
        backToDashBtn.innerHTML = '<i class="ph ph-arrow-left"></i> Back to Dashboard';
        backToDashBtn.onclick = () => showSection(homeSection);

        // Wrap original header content in a div
        const originalContent = document.createElement('div');
        originalContent.innerHTML = formHeader.innerHTML;
        formHeader.innerHTML = '';
        formHeader.appendChild(originalContent);
        formHeader.appendChild(backToDashBtn);
    }

    // Download PDF
    downloadPdfBtn.addEventListener('click', () => {
        triggerPdfDownload(downloadPdfBtn);
    });

    // Common function for PDF download - uses jsPDF directly for a reliable, proper PDF
    function triggerPdfDownload(btnElement) {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert('PDF library not loaded. Please refresh and try again.');
            return;
        }

        // Add a loading state to button
        const originalText = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Generating...';
        btnElement.disabled = true;

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

            const pageW = 210;
            const pageH = 297;
            const margin = 20;
            const contentW = pageW - margin * 2;
            let y = margin;

            // Helper: add wrapped text, with automatic page breaks
            function addWrappedText(text, fontSize, style, align, spaceBefore, spaceAfter) {
                doc.setFontSize(fontSize);
                doc.setFont('times', style || 'normal');
                if (spaceBefore) y += spaceBefore;

                const lines = doc.splitTextToSize(text, contentW);
                const lineH = fontSize * 0.4;

                lines.forEach(line => {
                    if (y + lineH > pageH - margin) {
                        doc.addPage();
                        y = margin;
                    }
                    let x = margin;
                    if (align === 'center') x = pageW / 2;
                    if (align === 'right') x = pageW - margin;
                    doc.text(line, x, y, { align: align || 'left' });
                    y += lineH + 1.5;
                });

                if (spaceAfter) y += spaceAfter;
            }

            // Gather form data
            const name = complainantName.value;
            const phone = complainantPhone.value;
            const address = complainantAddress.value;
            const location = incidentLocationInput.value;
            const appLocation = usageLocationInput.value;
            const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
            const refNo = `VB-${Math.floor(Math.random() * 1000000)}`;

            let rawComplaint = complaintText.value.trim();
            if (rawComplaint.length > 0) {
                rawComplaint = rawComplaint.charAt(0).toUpperCase() + rawComplaint.slice(1);
                if (!/[.!?]$/.test(rawComplaint)) rawComplaint += '.';
            }

            let authorityName, authorityAddress, subject;
            switch (authoritySelect.value) {
                case 'police':
                    authorityName = 'The Station House Officer (SHO)';
                    authorityAddress = 'Local Police Station, [City/District]';
                    subject = 'Formal Report Regarding an Incident / Grievance';
                    break;
                case 'municipal':
                    authorityName = 'The Municipal Commissioner';
                    authorityAddress = 'Municipal Corporation Office, [City/District]';
                    subject = 'Complaint Regarding Civic / Municipal Issue';
                    break;
                case 'consumer':
                    authorityName = 'The President';
                    authorityAddress = 'District Consumer Disputes Redressal Forum, [City/District]';
                    subject = 'Grievance Regarding Consumer Rights Violation';
                    break;
                default:
                    authorityName = 'To Whom It May Concern';
                    authorityAddress = '[Address]';
                    subject = 'Formal Complaint';
            }

            // ── Document Header ──
            doc.setDrawColor(0);
            doc.setLineWidth(0.5);

            addWrappedText('FORMAL COMPLAINT DOCUMENT', 16, 'bold', 'center', 0, 2);
            addWrappedText('Generated via VoiceBridge Platform', 10, 'italic', 'center', 0, 4);
            doc.line(margin, y, pageW - margin, y);
            y += 6;

            // ── Date & Reference ──
            doc.setFontSize(11);
            doc.setFont('times', 'normal');
            doc.text(`Date: ${date}`, margin, y);
            doc.text(`Reference No: ${refNo}`, pageW - margin, y, { align: 'right' });
            y += 10;

            // ── To Section ──
            addWrappedText('To,', 11, 'bold', 'left', 0, 1);
            addWrappedText(authorityName + ',', 11, 'normal', 'left', 0, 1);
            addWrappedText(authorityAddress, 11, 'normal', 'left', 0, 8);

            // ── Subject ──
            addWrappedText(`Subject: ${subject}`, 11, 'bold', 'center', 0, 8);
            doc.line(margin, y - 5, pageW - margin, y - 5);
            y += 2;

            // ── Salutation ──
            addWrappedText('Respected Sir/Madam,', 11, 'normal', 'left', 0, 4);

            // ── Body ──
            const bodyIntro = `I, ${name}, resident of ${address}, am writing to formally bring to your attention an incident that occurred at/near ${location}.${appLocation ? ` This complaint is being filed from ${appLocation} using the VoiceBridge platform.` : ' This complaint is being filed using the VoiceBridge platform.'}`;
            addWrappedText(bodyIntro, 11, 'normal', 'left', 0, 4);

            addWrappedText('The details of the concern are as follows:', 11, 'normal', 'left', 0, 3);
            addWrappedText(`"${rawComplaint}"`, 11, 'italic', 'left', 0, 4);

            addWrappedText('I request you to kindly look into this matter urgently and take the necessary action as per the rules and regulations. I am willing to cooperate fully with any inquiry and provide further details if required.', 11, 'normal', 'left', 0, 4);

            addWrappedText('Thanking you in anticipation.', 11, 'normal', 'left', 0, 12);

            // ── Signature ──
            doc.line(pageW - margin - 60, y, pageW - margin, y);
            y += 5;
            addWrappedText('Yours Faithfully,', 11, 'bold', 'right', 0, 1);
            addWrappedText(name, 11, 'normal', 'right', 0, 1);
            addWrappedText(`Contact: ${phone}`, 11, 'normal', 'right', 0, 0);

            // ── Save ──
            const filename = `Complaint_${name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
            doc.save(filename);

        } catch (err) {
            console.error('PDF Generation Error:', err);
            alert('Failed to generate PDF: ' + err.message);
        } finally {
            btnElement.innerHTML = originalText;
            btnElement.disabled = false;
        }
    }

    // Handle Saving to Firestore
    async function saveComplaintToDB(complaintData) {
        try {
            // Disable button during saving
            const originalText = saveToDbBtn.innerHTML;
            saveToDbBtn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Saving...';
            saveToDbBtn.disabled = true;

            const docRef = await addDoc(collection(db, "complaints"), complaintData);
            console.log("Document written with ID: ", docRef.id);
            alert("Complaint successfully saved to the database!");

            saveToDbBtn.innerHTML = '<i class="ph ph-check-circle"></i> Saved';
            saveToDbBtn.classList.remove('btn-primary');
            saveToDbBtn.classList.add('btn-success');

        } catch (e) {
            console.error("Error adding document: ", e);
            alert("Error saving complaint. Please try again.");
            saveToDbBtn.innerHTML = '<i class="ph ph-cloud-arrow-up"></i> Save to Database';
            saveToDbBtn.disabled = false;
        }
    }

    // Replace the preview action buttons to add the "Save to Database" button
    function setupPreviewButtons(complaintData) {
        const actionArea = document.querySelector('.action-buttons');
        actionArea.innerHTML = ''; // Clear existing

        saveToDbBtn.type = 'button';
        saveToDbBtn.className = 'btn btn-primary';
        saveToDbBtn.innerHTML = '<i class="ph ph-cloud-arrow-up"></i> Save to Database';
        saveToDbBtn.disabled = false;

        saveToDbBtn.onclick = () => saveComplaintToDB(complaintData);

        actionArea.appendChild(saveToDbBtn);
        actionArea.appendChild(downloadPdfBtn);
    }

    // --- Document Generation Logic ---
    function generateFormalDocument() {
        const name = complainantName.value;
        const phone = complainantPhone.value;
        const address = complainantAddress.value;
        const location = incidentLocationInput.value;
        const rawComplaint = complaintText.value;
        const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const appLocation = usageLocationInput.value;

        let authorityName = "";
        let authorityAddress = "";
        let subject = "";

        // Determine formatting based on selected authority
        switch (authoritySelect.value) {
            case 'police':
                authorityName = "The Station House Officer (SHO)";
                authorityAddress = "Local Police Station,<br>[City/District]";
                subject = "Formal Report Regarding an Incident / Grievance";
                break;
            case 'municipal':
                authorityName = "The Municipal Commissioner";
                authorityAddress = "Municipal Corporation Office,<br>[City/District]";
                subject = "Complaint Regarding Civic / Municipal Issue";
                break;
            case 'consumer':
                authorityName = "The President";
                authorityAddress = "District Consumer Disputes Redressal Forum,<br>[City/District]";
                subject = "Grievance Regarding Consumer Rights Violation";
                break;
            default:
                authorityName = "To Whom It May Concern";
                authorityAddress = "[Address]";
                subject = "Formal Complaint";
        }

        // Clean up the raw complaint to look more formal (basic formatting)
        // Capitalize first letter, ensure it ends with period
        let formattedComplaint = rawComplaint.trim();
        if (formattedComplaint.length > 0) {
            formattedComplaint = formattedComplaint.charAt(0).toUpperCase() + formattedComplaint.slice(1);
            if (!/[.!?]$/.test(formattedComplaint)) {
                formattedComplaint += ".";
            }
        }

        const html = `
            <div class="doc-header">
                <h1>Formal Complaint Document</h1>
                <p>Generated via VoiceBridge Platform</p>
            </div>
            
            <div class="doc-meta">
                <div><strong>Date:</strong> ${date}</div>
                <div><strong>Reference No:</strong> VB-${Math.floor(Math.random() * 1000000)}</div>
            </div>

            <div class="doc-to-section">
                <strong>To,</strong><br>
                ${authorityName},<br>
                ${authorityAddress}
            </div>

            <div class="doc-subject">
                Subject: ${subject}
            </div>

            <div class="doc-body">
                <p>Respected Sir/Madam,</p>
                <br>
                <p>I, <strong>${name}</strong>, resident of <strong>${address}</strong>, am writing to formally bring to your attention an incident that occurred at/near <strong>${location}</strong>. This complaint is being filed ${appLocation ? `from <strong>${appLocation}</strong> ` : ''}using the VoiceBridge platform.</p>
                <br>
                <p>The details of the concern are as follows:</p>
                <p><em>"${formattedComplaint}"</em></p>
                <br>
                <p>I request you to kindly look into this matter urgently and take the necessary action as per the rules and regulations. I am willing to cooperate fully with any inquiry and provide further details if required.</p>
                <br>
                <p>Thanking you in anticipation.</p>
            </div>

            <div class="doc-signature">
                <div class="doc-signature-block">
                    <div class="doc-signature-line"></div>
                    <strong>Yours Faithfully,</strong><br>
                    ${name}<br>
                    Contact: ${phone}
                </div>
            </div>
        `;

        complaintDocument.innerHTML = html;

        // Setup the Save to Database button with the current data
        setupPreviewButtons({
            name: name,
            phone: phone,
            address: address,
            location: location,
            appUsageLocation: appLocation,
            authority: authoritySelect.value,
            statement: rawComplaint,
            formattedStatement: formattedComplaint,
            date: date,
            userEmail: emailInput.value || "anonymous",
            timestamp: new Date().toISOString()
        });
    }
});
