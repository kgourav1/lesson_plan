// Lesson Plan Generator JavaScript

class LessonPlanGenerator {
    constructor() {
        this.init();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupAll());
        } else {
            this.setupAll();
        }
    }

    setupAll() {
        this.setupEventListeners();
        this.setupCollapsibleSections();
        this.setupAutoSave();
        this.updateProgress();
        console.log('Lesson Plan Generator initialized');
    }

    setupEventListeners() {
        const form = document.getElementById('lessonPlanForm');
        if (!form) {
            console.error('Form not found');
            return;
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit(e);
        });

        // Button event listeners with null checks
        const saveDraftBtn = document.getElementById('saveDraftBtn');
        if (saveDraftBtn) {
            saveDraftBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.saveDraft();
            });
        }

        const loadDraftBtn = document.getElementById('loadDraftBtn');
        if (loadDraftBtn) {
            loadDraftBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadDraft();
            });
        }

        const previewBtn = document.getElementById('previewBtn');
        if (previewBtn) {
            previewBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showPreview();
            });
        }

        const resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetForm();
            });
        }

        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn) {
            generateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleFormSubmit(e);
            });
        }

        // Form change listener for progress tracking
        form.addEventListener('input', () => {
            this.updateProgress();
            this.debouncedAutoSave();
        });

        console.log('Event listeners setup complete');
    }

    setupCollapsibleSections() {
        const collapsibleHeaders = document.querySelectorAll('.collapsible');
        console.log('Found collapsible headers:', collapsibleHeaders.length);
        
        collapsibleHeaders.forEach(header => {
            header.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = header.getAttribute('data-section');
                const section = document.getElementById(sectionId);
                const icon = header.querySelector('.toggle-icon');
                
                if (!section) {
                    console.error('Section not found:', sectionId);
                    return;
                }
                
                if (section.classList.contains('collapsed')) {
                    section.classList.remove('collapsed');
                    if (icon) icon.classList.remove('rotated');
                    section.style.maxHeight = section.scrollHeight + 'px';
                } else {
                    section.classList.add('collapsed');
                    if (icon) icon.classList.add('rotated');
                    section.style.maxHeight = '0';
                }
            });
        });
    }

    setupAutoSave() {
        this.autoSaveTimeout = null;
        this.debouncedAutoSave = () => {
            clearTimeout(this.autoSaveTimeout);
            this.autoSaveTimeout = setTimeout(() => {
                this.saveDraft(true);
            }, 2000);
        };
    }

    updateProgress() {
        const form = document.getElementById('lessonPlanForm');
        if (!form) return;

        const requiredFields = form.querySelectorAll('[required]');
        const filledFields = Array.from(requiredFields).filter(field => {
            if (field.type === 'checkbox') {
                return document.querySelectorAll(`input[name="${field.name}"]:checked`).length > 0;
            }
            return field.value.trim() !== '';
        });

        const percentage = Math.round((filledFields.length / requiredFields.length) * 100);
        const completionElement = document.getElementById('completionPercent');
        if (completionElement) {
            completionElement.textContent = `${percentage}%`;
        }
        
        // Update progress bar if it exists
        const progressBar = document.querySelector('.completion-progress');
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
        }
    }

    handleFormSubmit(e) {
        e.preventDefault();
        console.log('Form submit triggered');
        
        if (this.validateForm()) {
            console.log('Form validation passed, generating document');
            this.showLoading();
            // Add a small delay to show loading state
            setTimeout(() => {
                this.generateDocument();
            }, 500);
        } else {
            console.log('Form validation failed');
        }
    }

    validateForm() {
        const form = document.getElementById('lessonPlanForm');
        if (!form) return false;

        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;
        
        // Clear previous error states
        document.querySelectorAll('.error-message').forEach(msg => msg.remove());
        document.querySelectorAll('.form-control.error').forEach(field => field.classList.remove('error'));

        requiredFields.forEach(field => {
            if (field.value.trim() === '') {
                this.showFieldError(field, 'This field is required');
                isValid = false;
            }
        });

        // Check if at least one learning outcome is filled
        const learningOutcomes = document.querySelectorAll('textarea[name="learningOutcome[]"]');
        const hasLearningOutcome = Array.from(learningOutcomes).some(textarea => textarea.value.trim() !== '');
        
        if (!hasLearningOutcome) {
            this.showFieldError(learningOutcomes[0], 'At least one learning outcome is required');
            isValid = false;
        }

        if (!isValid) {
            this.showMessage('Please fill in all required fields', 'error');
        }

        return isValid;
    }

    showFieldError(field, message) {
        if (!field) return;
        field.classList.add('error');
        const errorDiv = document.createElement('span');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        field.parentNode.appendChild(errorDiv);
    }

    showMessage(message, type = 'success') {
        const messageDiv = document.createElement('div');
        messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
        messageDiv.textContent = message;
        
        const form = document.getElementById('lessonPlanForm');
        if (form) {
            form.insertBefore(messageDiv, form.firstChild);
            setTimeout(() => messageDiv.remove(), 5000);
        }
    }

    showLoading() {
        const modal = document.getElementById('loadingModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        // Disable form submit button
        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn) {
            generateBtn.disabled = true;
            generateBtn.textContent = 'Generating...';
        }
    }

    hideLoading() {
        const modal = document.getElementById('loadingModal');
        if (modal) {
            modal.classList.add('hidden');
        }
        // Re-enable form submit button
        const generateBtn = document.getElementById('generateBtn');
        if (generateBtn) {
            generateBtn.disabled = false;
            generateBtn.textContent = 'Generate Document';
        }
    }

    async generateDocument() {
        console.log('Generating document...');
        
        try {
            // Check if required libraries are loaded
            if (typeof docx === 'undefined') {
                throw new Error('DOCX library not loaded. Please refresh the page.');
            }
            
            if (typeof saveAs === 'undefined') {
                throw new Error('FileSaver library not loaded. Please refresh the page.');
            }
            
            const formData = this.collectFormData();
            console.log('Form data collected:', formData);
            
            const doc = await this.createWordDocument(formData);
            console.log('Word document created');
            
            // Generate filename
            const subject = (formData.subject || 'subject').replace(/[^a-z0-9]/gi, '-').toLowerCase();
            const lesson = (formData.lessonName || 'lesson').replace(/[^a-z0-9]/gi, '-').toLowerCase();
            const filename = `${subject}-${lesson}-lesson-plan.docx`;
            
            // Use the correct static method for docx.js
            console.log('Converting document to blob...');
            const blob = await docx.Packer.toBlob(doc);
            console.log('Document converted to blob, downloading...');
            
            saveAs(blob, filename);
            
            this.hideLoading();
            this.showMessage('Document generated and downloaded successfully!');
            
        } catch (error) {
            console.error('Error generating document:', error);
            this.hideLoading();
            
            let errorMessage = 'Error generating document: ' + error.message;
            if (error.message.includes('docx')) {
                errorMessage = 'Document library not loaded. Please refresh the page and try again.';
            } else if (error.message.includes('saveAs')) {
                errorMessage = 'File download library not loaded. Please refresh the page and try again.';
            }
            
            this.showMessage(errorMessage, 'error');
        }
    }

    collectFormData() {
        const form = document.getElementById('lessonPlanForm');
        if (!form) return {};

        const formData = new FormData(form);
        const data = {};

        // Basic fields
        for (let [key, value] of formData.entries()) {
            if (key.endsWith('[]')) {
                const arrayKey = key.slice(0, -2);
                if (!data[arrayKey]) data[arrayKey] = [];
                if (value.trim()) data[arrayKey].push(value);
            } else {
                data[key] = value;
            }
        }

        // Handle checkboxes
        data.pedagogicalStrategies = Array.from(form.querySelectorAll('input[name="pedagogicalStrategies"]:checked')).map(cb => cb.value);
        data.centurySkills = Array.from(form.querySelectorAll('input[name="centurySkills"]:checked')).map(cb => cb.value);

        // Handle assessment table
        data.assessmentData = this.collectAssessmentData();

        return data;
    }

    collectAssessmentData() {
        const rows = document.querySelectorAll('#assessmentTableBody tr');
        const assessmentData = [];

        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length === 6) {
                const rowData = {
                    classItem: cells[0].querySelector('select')?.value || '',
                    classItemCount: cells[1].querySelector('input')?.value || '',
                    classLONumber: cells[2].querySelector('input')?.value || '',
                    homeItem: cells[3].querySelector('select')?.value || '',
                    homeItemCount: cells[4].querySelector('input')?.value || '',
                    homeLONumber: cells[5].querySelector('input')?.value || ''
                };
                assessmentData.push(rowData);
            }
        });

        return assessmentData;
    }

    async createWordDocument(data) {
        console.log('Creating Word document structure...');
        
        const doc = new docx.Document({
            styles: {
                paragraphStyles: [
                    {
                        id: "heading1",
                        name: "Heading 1",
                        basedOn: "Normal",
                        next: "Normal",
                        quickFormat: true,
                        run: {
                            size: 28,
                            bold: true,
                            font: "Times New Roman"
                        },
                        paragraph: {
                            alignment: docx.AlignmentType.CENTER,
                            spacing: { after: 240 }
                        }
                    }
                ]
            },
            sections: [{
                properties: {
                    page: {
                        margin: {
                            top: 1440,
                            right: 1440,
                            bottom: 1440,
                            left: 1440
                        }
                    }
                },
                children: [
                    // Header
                    new docx.Paragraph({
                        children: [
                            new docx.TextRun({
                                text: (data.schoolName || 'School Name').toUpperCase(),
                                bold: true,
                                size: 28,
                                font: "Times New Roman"
                            })
                        ],
                        alignment: docx.AlignmentType.CENTER,
                        spacing: { after: 240 }
                    }),
                    
                    new docx.Paragraph({
                        children: [
                            new docx.TextRun({
                                text: "COMPETENCY BASED LESSON PLAN",
                                bold: true,
                                size: 24,
                                font: "Times New Roman"
                            })
                        ],
                        alignment: docx.AlignmentType.CENTER,
                        spacing: { after: 480 }
                    }),

                    // Basic Information Table
                    this.createInfoTable(data),

                    // All sections
                    ...this.createSection("A", "Learning Outcomes (Specific to the lesson mapped with NCERT learning outcomes)", data.learningOutcome),
                    ...this.createSection("B", "Details of Pedagogical Strategies/Process", 
                        [...(data.pedagogicalStrategies || []), ...(data.pedagogicalDetails ? [data.pedagogicalDetails] : [])]),
                    ...this.createSection("C", "Topic of the lesson for presentation by the students", data.presentationTopic),
                    ...this.createSection("D", "Name 21st Century Skills to be developed", data.centurySkills),
                    ...this.createSection("E", "Activities/Experiments/Hands-on-learning/Projects", data.activity),
                    ...this.createInterdisciplinarySection(data),
                    ...this.createSection("G", "Resources (including ICT)", data.resource),
                    ...this.createAssessmentSection(data.assessmentData),
                    ...this.createSection("I", "Remedial Teaching Plans/Plan for unfinished portion of previous unit", 
                        data.remedialPlans ? [data.remedialPlans] : []),
                    ...this.createSection("J", "Inclusive Practices (Activities/Support measures for Differently abled students)", 
                        data.inclusivePractices ? [data.inclusivePractices] : []),
                    ...this.createSignatureSection()
                ]
            }]
        });

        return doc;
    }

    createInfoTable(data) {
        return new docx.Table({
            width: { size: 100, type: docx.WidthType.PERCENTAGE },
            rows: [
                new docx.TableRow({
                    children: [
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: "Teacher Name:", font: "Times New Roman", size: 24 })]
                            })],
                            width: { size: 25, type: docx.WidthType.PERCENTAGE }
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: data.teacherName || "", font: "Times New Roman", size: 24 })]
                            })],
                            width: { size: 25, type: docx.WidthType.PERCENTAGE }
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: "Subject:", font: "Times New Roman", size: 24 })]
                            })],
                            width: { size: 25, type: docx.WidthType.PERCENTAGE }
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: data.subject || "", font: "Times New Roman", size: 24 })]
                            })],
                            width: { size: 25, type: docx.WidthType.PERCENTAGE }
                        })
                    ]
                }),
                new docx.TableRow({
                    children: [
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: "Designation:", font: "Times New Roman", size: 24 })]
                            })]
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: data.designation || "", font: "Times New Roman", size: 24 })]
                            })]
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: "Class & Section:", font: "Times New Roman", size: 24 })]
                            })]
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: `${data.className || ""} ${data.section || ""}`, font: "Times New Roman", size: 24 })]
                            })]
                        })
                    ]
                }),
                new docx.TableRow({
                    children: [
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: "Lesson/Unit:", font: "Times New Roman", size: 24 })]
                            })]
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: data.lessonName || "", font: "Times New Roman", size: 24 })]
                            })],
                            columnSpan: 3
                        })
                    ]
                }),
                new docx.TableRow({
                    children: [
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: "No. of Periods:", font: "Times New Roman", size: 24 })]
                            })]
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: data.periods || "", font: "Times New Roman", size: 24 })]
                            })]
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: "Duration:", font: "Times New Roman", size: 24 })]
                            })]
                        }),
                        new docx.TableCell({
                            children: [new docx.Paragraph({
                                children: [new docx.TextRun({ text: `${data.startDate || ""} to ${data.endDate || ""}`, font: "Times New Roman", size: 24 })]
                            })]
                        })
                    ]
                })
            ]
        });
    }

    createSection(letter, title, content) {
        const elements = [
            new docx.Paragraph({
                children: [
                    new docx.TextRun({
                        text: `${letter}. ${title}`,
                        bold: true,
                        size: 24,
                        font: "Times New Roman"
                    })
                ],
                spacing: { before: 240, after: 120 }
            })
        ];

        if (content && content.length > 0) {
            content.forEach((item, index) => {
                if (item && item.trim()) {
                    elements.push(
                        new docx.Paragraph({
                            children: [
                                new docx.TextRun({
                                    text: `${index + 1}. ${item}`,
                                    font: "Times New Roman",
                                    size: 24
                                })
                            ],
                            spacing: { after: 120 }
                        })
                    );
                }
            });
        } else {
            elements.push(
                new docx.Paragraph({
                    children: [
                        new docx.TextRun({
                            text: "Not specified",
                            font: "Times New Roman",
                            size: 24,
                            italics: true
                        })
                    ],
                    spacing: { after: 120 }
                })
            );
        }

        return elements;
    }

    createInterdisciplinarySection(data) {
        return [
            new docx.Paragraph({
                children: [
                    new docx.TextRun({
                        text: "F. Interdisciplinary linkage and infusion of Life Skills, Values, Gender Sensitivity and Environmental Awareness",
                        bold: true,
                        size: 24,
                        font: "Times New Roman"
                    })
                ],
                spacing: { before: 240, after: 120 }
            }),
            new docx.Paragraph({
                children: [
                    new docx.TextRun({
                        text: `Physics & IT: ${data.physicsIT || "Not specified"}`,
                        font: "Times New Roman",
                        size: 24
                    })
                ],
                spacing: { after: 120 }
            }),
            new docx.Paragraph({
                children: [
                    new docx.TextRun({
                        text: `Values: ${data.values || "Not specified"}`,
                        font: "Times New Roman",
                        size: 24
                    })
                ],
                spacing: { after: 120 }
            }),
            new docx.Paragraph({
                children: [
                    new docx.TextRun({
                        text: `Life Skills: ${data.lifeSkills || "Not specified"}`,
                        font: "Times New Roman",
                        size: 24
                    })
                ],
                spacing: { after: 120 }
            }),
            new docx.Paragraph({
                children: [
                    new docx.TextRun({
                        text: `Environmental Awareness: ${data.environmental || "Not specified"}`,
                        font: "Times New Roman",
                        size: 24
                    })
                ],
                spacing: { after: 120 }
            })
        ];
    }

    createAssessmentSection(assessmentData) {
        const elements = [
            new docx.Paragraph({
                children: [
                    new docx.TextRun({
                        text: "H. Assessment items for measuring the attainment of learning outcomes in the class and as home assignments",
                        bold: true,
                        size: 24,
                        font: "Times New Roman"
                    })
                ],
                spacing: { before: 240, after: 120 }
            })
        ];

        if (assessmentData && assessmentData.length > 0 && assessmentData.some(row => row.classItem || row.homeItem)) {
            const table = new docx.Table({
                width: { size: 100, type: docx.WidthType.PERCENTAGE },
                rows: [
                    new docx.TableRow({
                        children: [
                            new docx.TableCell({
                                children: [new docx.Paragraph({ 
                                    children: [new docx.TextRun({
                                        text: "CLASS ASSESSMENT",
                                        bold: true,
                                        font: "Times New Roman",
                                        size: 22
                                    })],
                                    alignment: docx.AlignmentType.CENTER
                                })],
                                columnSpan: 3
                            }),
                            new docx.TableCell({
                                children: [new docx.Paragraph({ 
                                    children: [new docx.TextRun({
                                        text: "HOME ASSIGNMENT",
                                        bold: true,
                                        font: "Times New Roman",
                                        size: 22
                                    })],
                                    alignment: docx.AlignmentType.CENTER
                                })],
                                columnSpan: 3
                            })
                        ]
                    }),
                    new docx.TableRow({
                        children: [
                            "Items", "No of Items", "Sl.No. of LO", "Items", "No. of Items", "Sl.No. of LO"
                        ].map(header => new docx.TableCell({
                            children: [new docx.Paragraph({ 
                                children: [new docx.TextRun({
                                    text: header,
                                    bold: true,
                                    font: "Times New Roman",
                                    size: 20
                                })],
                                alignment: docx.AlignmentType.CENTER
                            })]
                        }))
                    }),
                    ...assessmentData.map(row => new docx.TableRow({
                        children: [
                            row.classItem || "",
                            row.classItemCount || "",
                            row.classLONumber || "",
                            row.homeItem || "",
                            row.homeItemCount || "",
                            row.homeLONumber || ""
                        ].map(cell => new docx.TableCell({
                            children: [new docx.Paragraph({ 
                                children: [new docx.TextRun({
                                    text: cell,
                                    font: "Times New Roman",
                                    size: 20
                                })]
                            })]
                        }))
                    }))
                ]
            });
            elements.push(table);
        } else {
            elements.push(
                new docx.Paragraph({
                    children: [
                        new docx.TextRun({
                            text: "No assessment items specified",
                            font: "Times New Roman",
                            size: 24,
                            italics: true
                        })
                    ],
                    spacing: { after: 120 }
                })
            );
        }

        return elements;
    }

    createSignatureSection() {
        return [
            new docx.Paragraph({ 
                text: "", 
                spacing: { before: 480 } 
            }),
            new docx.Table({
                width: { size: 100, type: docx.WidthType.PERCENTAGE },
                rows: [
                    new docx.TableRow({
                        children: [
                            new docx.TableCell({
                                children: [
                                    new docx.Paragraph({
                                        children: [new docx.TextRun({ text: "Date:", font: "Times New Roman", size: 24 })]
                                    }),
                                    new docx.Paragraph({ 
                                        text: "", 
                                        spacing: { after: 240 } 
                                    }),
                                    new docx.Paragraph({
                                        children: [new docx.TextRun({ text: "Signature of Teacher", font: "Times New Roman", size: 24 })]
                                    })
                                ]
                            }),
                            new docx.TableCell({
                                children: [
                                    new docx.Paragraph({
                                        children: [new docx.TextRun({ text: "Date:", font: "Times New Roman", size: 24 })]
                                    }),
                                    new docx.Paragraph({ 
                                        text: "", 
                                        spacing: { after: 240 } 
                                    }),
                                    new docx.Paragraph({
                                        children: [new docx.TextRun({ text: "Signature of HoD", font: "Times New Roman", size: 24 })]
                                    })
                                ]
                            })
                        ]
                    })
                ]
            })
        ];
    }

    saveDraft(isAutoSave = false) {
        try {
            const formData = this.collectFormData();
            localStorage.setItem('lessonPlanDraft', JSON.stringify(formData));
            
            if (!isAutoSave) {
                this.showMessage('Draft saved successfully!');
            } else {
                this.showAutoSaveIndicator();
            }
        } catch (error) {
            console.error('Error saving draft:', error);
            if (!isAutoSave) {
                this.showMessage('Error saving draft', 'error');
            }
        }
    }

    loadDraft() {
        try {
            const draft = localStorage.getItem('lessonPlanDraft');
            if (draft) {
                const data = JSON.parse(draft);
                this.populateForm(data);
                this.showMessage('Draft loaded successfully!');
            } else {
                this.showMessage('No draft found', 'error');
            }
        } catch (error) {
            console.error('Error loading draft:', error);
            this.showMessage('Error loading draft', 'error');
        }
    }

    populateForm(data) {
        const form = document.getElementById('lessonPlanForm');
        if (!form || !data) return;
        
        // Populate basic fields
        Object.keys(data).forEach(key => {
            const field = form.querySelector(`[name="${key}"]`);
            if (field && !key.endsWith('[]') && typeof data[key] === 'string') {
                field.value = data[key];
            }
        });

        // Populate checkboxes
        if (data.pedagogicalStrategies) {
            data.pedagogicalStrategies.forEach(strategy => {
                const checkbox = form.querySelector(`input[name="pedagogicalStrategies"][value="${strategy}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }

        if (data.centurySkills) {
            data.centurySkills.forEach(skill => {
                const checkbox = form.querySelector(`input[name="centurySkills"][value="${skill}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }

        this.updateProgress();
    }

    showAutoSaveIndicator() {
        let indicator = document.querySelector('.auto-save-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'auto-save-indicator';
            indicator.textContent = 'Draft saved';
            document.body.appendChild(indicator);
        }
        
        indicator.classList.add('show');
        setTimeout(() => indicator.classList.remove('show'), 2000);
    }

    showPreview() {
        console.log('Showing preview...');
        const formData = this.collectFormData();
        const previewContent = this.generatePreviewHTML(formData);
        
        const previewContentElement = document.getElementById('previewContent');
        const previewModal = document.getElementById('previewModal');
        
        if (previewContentElement && previewModal) {
            previewContentElement.innerHTML = previewContent;
            previewModal.classList.remove('hidden');
        }
    }

    generatePreviewHTML(data) {
        return `
            <div class="preview-document">
                <div class="preview-header">
                    <div class="preview-title">${data.schoolName || 'School Name'}</div>
                    <div style="font-weight: bold; font-size: 14pt;">COMPETENCY BASED LESSON PLAN</div>
                </div>
                
                <table class="preview-table" style="margin-bottom: 20px;">
                    <tr>
                        <td><strong>Teacher Name:</strong></td>
                        <td>${data.teacherName || ''}</td>
                        <td><strong>Subject:</strong></td>
                        <td>${data.subject || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>Designation:</strong></td>
                        <td>${data.designation || ''}</td>
                        <td><strong>Class & Section:</strong></td>
                        <td>${data.className || ''} ${data.section || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>Lesson/Unit:</strong></td>
                        <td colspan="3">${data.lessonName || ''}</td>
                    </tr>
                    <tr>
                        <td><strong>No. of Periods:</strong></td>
                        <td>${data.periods || ''}</td>
                        <td><strong>Duration:</strong></td>
                        <td>${data.startDate || ''} to ${data.endDate || ''}</td>
                    </tr>
                </table>

                ${this.renderPreviewSection('A', 'Learning Outcomes', data.learningOutcome)}
                ${this.renderPreviewSection('B', 'Pedagogical Strategies', [...(data.pedagogicalStrategies || []), ...(data.pedagogicalDetails ? [data.pedagogicalDetails] : [])])}
                ${this.renderPreviewSection('C', 'Student Presentation Topics', data.presentationTopic)}
                ${this.renderPreviewSection('D', '21st Century Skills', data.centurySkills)}
                ${this.renderPreviewSection('E', 'Activities/Experiments', data.activity)}
                
                <div class="preview-section">
                    <div class="preview-section-title">F. Interdisciplinary Linkages</div>
                    <p><strong>Physics & IT:</strong> ${data.physicsIT || 'Not specified'}</p>
                    <p><strong>Values:</strong> ${data.values || 'Not specified'}</p>
                    <p><strong>Life Skills:</strong> ${data.lifeSkills || 'Not specified'}</p>
                    <p><strong>Environmental Awareness:</strong> ${data.environmental || 'Not specified'}</p>
                </div>

                ${this.renderPreviewSection('G', 'Resources', data.resource)}
                ${this.renderPreviewAssessment(data.assessmentData)}
                ${this.renderPreviewSection('I', 'Remedial Teaching Plans', data.remedialPlans ? [data.remedialPlans] : [])}
                ${this.renderPreviewSection('J', 'Inclusive Practices', data.inclusivePractices ? [data.inclusivePractices] : [])}
                
                <div style="margin-top: 40px;">
                    <table class="preview-table">
                        <tr>
                            <td style="width: 50%;">
                                <p>Date: ___________</p>
                                <br><br>
                                <p>Signature of Teacher</p>
                            </td>
                            <td style="width: 50%;">
                                <p>Date: ___________</p>
                                <br><br>
                                <p>Signature of HoD</p>
                            </td>
                        </tr>
                    </table>
                </div>
            </div>
        `;
    }

    renderPreviewSection(letter, title, content) {
        let html = `<div class="preview-section">
            <div class="preview-section-title">${letter}. ${title}</div>`;
        
        if (content && content.length > 0) {
            content.forEach((item, index) => {
                if (item && item.trim()) {
                    html += `<p>${index + 1}. ${item}</p>`;
                }
            });
        } else {
            html += '<p><em>Not specified</em></p>';
        }
        
        html += '</div>';
        return html;
    }

    renderPreviewAssessment(assessmentData) {
        let html = `<div class="preview-section">
            <div class="preview-section-title">H. Assessment Items</div>`;
        
        if (assessmentData && assessmentData.length > 0 && assessmentData.some(row => row.classItem || row.homeItem)) {
            html += `<table class="preview-table">
                <tr>
                    <th colspan="3">CLASS ASSESSMENT</th>
                    <th colspan="3">HOME ASSIGNMENT</th>
                </tr>
                <tr>
                    <th>Items</th>
                    <th>No of Items</th>
                    <th>Sl.No. of LO</th>
                    <th>Items</th>
                    <th>No. of Items</th>
                    <th>Sl.No. of LO</th>
                </tr>`;
            
            assessmentData.forEach(row => {
                html += `<tr>
                    <td>${row.classItem || ''}</td>
                    <td>${row.classItemCount || ''}</td>
                    <td>${row.classLONumber || ''}</td>
                    <td>${row.homeItem || ''}</td>
                    <td>${row.homeItemCount || ''}</td>
                    <td>${row.homeLONumber || ''}</td>
                </tr>`;
            });
            
            html += '</table>';
        } else {
            html += '<p><em>No assessment items specified</em></p>';
        }
        
        html += '</div>';
        return html;
    }

    resetForm() {
        if (confirm('Are you sure you want to reset the form? All unsaved data will be lost.')) {
            const form = document.getElementById('lessonPlanForm');
            if (form) {
                form.reset();
                localStorage.removeItem('lessonPlanDraft');
                this.updateProgress();
                this.showMessage('Form reset successfully!');
            }
        }
    }
}

// Global functions for dynamic content
function addLearningOutcome() {
    const container = document.getElementById('learningOutcomes');
    if (!container) return;
    
    const count = container.children.length;
    const newOutcome = document.createElement('div');
    newOutcome.className = 'form-group outcome-group';
    newOutcome.innerHTML = `
        <label class="form-label">Learning Outcome ${count + 1}</label>
        <textarea name="learningOutcome[]" class="form-control" rows="3"></textarea>
        <button type="button" class="remove-btn" onclick="removeElement(this.parentElement)">&times;</button>
    `;
    container.appendChild(newOutcome);
}

function addPresentationTopic() {
    const container = document.getElementById('presentationTopics');
    if (!container) return;
    
    const count = container.children.length;
    const newTopic = document.createElement('div');
    newTopic.className = 'form-group topic-group';
    newTopic.innerHTML = `
        <label class="form-label">Presentation Topic ${count + 1}</label>
        <textarea name="presentationTopic[]" class="form-control" rows="2"></textarea>
        <button type="button" class="remove-btn" onclick="removeElement(this.parentElement)">&times;</button>
    `;
    container.appendChild(newTopic);
}

function addActivity() {
    const container = document.getElementById('activities');
    if (!container) return;
    
    const count = container.children.length;
    const newActivity = document.createElement('div');
    newActivity.className = 'form-group activity-group';
    newActivity.innerHTML = `
        <label class="form-label">Activity/Experiment ${count + 1}</label>
        <textarea name="activity[]" class="form-control" rows="3"></textarea>
        <button type="button" class="remove-btn" onclick="removeElement(this.parentElement)">&times;</button>
    `;
    container.appendChild(newActivity);
}

function addResource() {
    const container = document.getElementById('resources');
    if (!container) return;
    
    const count = container.children.length;
    const newResource = document.createElement('div');
    newResource.className = 'form-group resource-group';
    newResource.innerHTML = `
        <label class="form-label">Resource ${count + 1}</label>
        <input type="text" name="resource[]" class="form-control">
        <button type="button" class="remove-btn" onclick="removeElement(this.parentElement)">&times;</button>
    `;
    container.appendChild(newResource);
}

function addAssessmentRow() {
    const tbody = document.getElementById('assessmentTableBody');
    if (!tbody) return;
    
    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td><select name="classItem[]" class="form-control assessment-select">
            <option value="">Select Item</option>
            <option value="Oral Quiz">Oral Quiz</option>
            <option value="Portfolio">Portfolio</option>
            <option value="Multiple choice Questions">Multiple choice Questions</option>
            <option value="Very Short Answer Questions">Very Short Answer Questions</option>
            <option value="Short Answer Questions">Short Answer Questions</option>
            <option value="Long Answer Questions">Long Answer Questions</option>
            <option value="Competency based Questions">Competency based Questions</option>
            <option value="Presentation">Presentation</option>
            <option value="Puzzle">Puzzle</option>
            <option value="Group Project">Group Project</option>
            <option value="Individual Project">Individual Project</option>
            <option value="Any other Item">Any other Item</option>
        </select></td>
        <td><input type="number" name="classItemCount[]" class="form-control assessment-input" min="0"></td>
        <td><input type="text" name="classLONumber[]" class="form-control assessment-input"></td>
        <td><select name="homeItem[]" class="form-control assessment-select">
            <option value="">Select Item</option>
            <option value="Oral Quiz">Oral Quiz</option>
            <option value="Portfolio">Portfolio</option>
            <option value="Multiple choice Questions">Multiple choice Questions</option>
            <option value="Very Short Answer Questions">Very Short Answer Questions</option>
            <option value="Short Answer Questions">Short Answer Questions</option>
            <option value="Long Answer Questions">Long Answer Questions</option>
            <option value="Competency based Questions">Competency based Questions</option>
            <option value="Presentation">Presentation</option>
            <option value="Puzzle">Puzzle</option>
            <option value="Group Project">Group Project</option>
            <option value="Individual Project">Individual Project</option>
            <option value="Any other Item">Any other Item</option>
        </select></td>
        <td><input type="number" name="homeItemCount[]" class="form-control assessment-input" min="0"></td>
        <td><input type="text" name="homeLONumber[]" class="form-control assessment-input"></td>
    `;
    tbody.appendChild(newRow);
}

function removeElement(element) {
    if (element && element.parentNode) {
        element.remove();
    }
}

function closePreview() {
    const modal = document.getElementById('previewModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Lesson Plan Generator');
    window.lessonPlanGenerator = new LessonPlanGenerator();
});

// Fallback initialization if DOMContentLoaded already fired
if (document.readyState !== 'loading') {
    console.log('DOM already loaded, initializing Lesson Plan Generator');
    window.lessonPlanGenerator = new LessonPlanGenerator();
}