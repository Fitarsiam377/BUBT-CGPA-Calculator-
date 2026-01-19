// Initialize with 8 course rows
document.addEventListener('DOMContentLoaded', function() {
    // Add initial 8 course rows
    for (let i = 0; i < 8; i++) {
        addCourseRow();
    }

    // Update validation message text
    const validationMsg = document.querySelector('.validation-message p');
    if (validationMsg) {
        validationMsg.innerHTML = 'Note: CT & Assignment marks must be 0-30, Mid marks must be 0-30, Final marks must be 0-40';
    }
});

let courseCounter = 0;

function addCourseRow() {
    courseCounter++;
    const tbody = document.getElementById('courseRows');
    const row = document.createElement('tr');

    row.innerHTML = `
        <td>
            <input type="text" placeholder="Course ${courseCounter}" class="course-name" oninput="updateFeedback()">
        </td>
        <td>
            <input type="number" min="0" max="30" placeholder="0-30" class="ct-marks" 
                   oninput="validateMarks(this, 30)" onblur="calculateRow(this)">
        </td>
        <td>
            <input type="number" min="0" max="30" placeholder="0-30" class="mid-marks" 
                   oninput="validateMarks(this, 30)" onblur="calculateRow(this)">
        </td>
        <td>
            <input type="number" min="0" max="40" placeholder="0-40" class="final-marks" 
                   oninput="validateMarks(this, 40)" onblur="calculateRow(this)">
        </td>
        <td>
            <input type="number" readonly class="total-marks">
        </td>
        <td class="grade-cell">
            <span class="grade-value" data-message="">-</span>
        </td>
        <td class="grade-point-cell">
            <span class="grade-point-value">0.00</span>
        </td>
    `;

    tbody.appendChild(row);
    row.style.animation = 'slideIn 0.5s ease-out';
}

function removeCourseRow() {
    const tbody = document.getElementById('courseRows');
    if (tbody.children.length > 1) {
        const lastRow = tbody.lastChild;
        lastRow.style.animation = 'slideOut 0.3s ease-out forwards';

        setTimeout(() => {
            tbody.removeChild(lastRow);
            courseCounter--;
            calculateCGPA();
            updateFeedback();
            showNotification('Course removed successfully!', 'info');
        }, 300);
    } else {
        showNotification('At least one course is required!', 'warning');
    }
}

// Validate marks input
function validateMarks(input, maxValue) {
    const value = parseFloat(input.value);

    if (input.value === '') {
        input.setCustomValidity("");
        return true;
    }

    if (isNaN(value)) {
        input.setCustomValidity("Please enter a valid number");
        showNotification('Please enter a valid number!', 'error');
        return false;
    }

    if (value < 0) {
        input.setCustomValidity(`Marks cannot be less than 0`);
        input.value = 0;
        showNotification(`Marks set to minimum value (0)`, 'info');
        return false;
    }

    if (value > maxValue) {
        input.setCustomValidity(`Marks cannot exceed ${maxValue}`);
        input.value = maxValue;
        showNotification(`Marks limited to maximum value (${maxValue})`, 'warning');
        return false;
    }

    input.setCustomValidity(""); // Clear validation message
    return true;
}

// Your corrected calculateGrade function
function calculateGrade(total) {
    let grade, point, message;

    if (total >= 80) {
        grade = 'A+'; point = 4.00; message = "Very Good! Excellent performance! 🎉";
    } else if (total >= 75) {
        grade = 'A'; point = 3.75; message = "Very Good! Keep up the great work! 👍";
    } else if (total >= 70) {
        grade = 'A-'; point = 3.50; message = "Very Good! You're doing well! 😊";
    } else if (total >= 65) {
        grade = 'B+'; point = 3.25; message = "No problem! You are on the right track! ✅";
    } else if (total >= 60) {
        grade = 'B'; point = 3.00; message = "Brave Guy! Don't panic, keep going! 💪";
    } else if (total >= 55) {
        grade = 'B-'; point = 2.75; message = "A lion always steps backward before attacking its target! Never give up! 🦁";
    } else if (total >= 50) {
        grade = 'C+'; point = 2.50; message = "Let's make a comeback, Champ! Never give up! 🔄";
    } else if (total >= 45) {
        grade = 'C'; point = 2.25; message = "Sensitive area! Need more practice and study! 📚";
    } else if (total >= 40) {
        grade = 'D'; point = 2.00; message = "Sensitive! Need more practice and study! ⚠️";
    } else {
        grade = 'F'; point = 0.00; message = "Failure is the pillar of success! Work harder next time! 💯";
    }

    return { grade, point, message };
}

function calculateRow(input) {
    const row = input.closest('tr');
    const ctInput = row.querySelector('.ct-marks');
    const midInput = row.querySelector('.mid-marks');
    const finalInput = row.querySelector('.final-marks');

    // Validate inputs - CT now 0-30, Mid 0-30, Final 0-40
    if (!validateMarks(ctInput, 30) || !validateMarks(midInput, 30) || !validateMarks(finalInput, 40)) {
        row.querySelector('.total-marks').value = '';
        row.querySelector('.grade-value').textContent = '-';
        row.querySelector('.grade-point-value').textContent = '0.00';
        row.querySelector('.grade-value').setAttribute('data-message', '');
        return;
    }

    const ct = parseFloat(ctInput.value) || 0;
    const mid = parseFloat(midInput.value) || 0;
    const final = parseFloat(finalInput.value) || 0;

    // Calculate total marks
    const total = ct + mid + final;
    const totalInput = row.querySelector('.total-marks');
    totalInput.value = total.toFixed(2);

    // Calculate grade with motivational message
    const { grade, point, message } = calculateGrade(total);

    // Update grade and grade point
    const gradeValue = row.querySelector('.grade-value');
    gradeValue.textContent = grade;
    gradeValue.setAttribute('data-message', message);
    gradeValue.style.color = getGradeColor(grade);
    gradeValue.title = message; // Tooltip

    row.querySelector('.grade-point-value').textContent = point.toFixed(2);

    // Update feedback immediately
    updateFeedback();
}

function getGradeColor(grade) {
    const colors = {
        'A+': '#4CAF50',
        'A': '#8BC34A',
        'A-': '#CDDC39',
        'B+': '#FFC107',
        'B': '#FF9800',
        'B-': '#FF5722',
        'C+': '#E91E63',
        'C': '#9C27B0',
        'D': '#673AB7',
        'F': '#F44336'
    };
    return colors[grade] || '#FFFFFF';
}

function calculateCGPA() {
    const rows = document.querySelectorAll('#courseRows tr');
    let totalGradePoints = 0;
    let validCourses = 0;
    let hasErrors = false;

    // Check for validation errors
    rows.forEach(row => {
        const ctInput = row.querySelector('.ct-marks');
        const midInput = row.querySelector('.mid-marks');
        const finalInput = row.querySelector('.final-marks');

        if (ctInput.value && !validateMarks(ctInput, 30) ||
            midInput.value && !validateMarks(midInput, 30) ||
            finalInput.value && !validateMarks(finalInput, 40)) {
            hasErrors = true;
        }
    });

    if (hasErrors) {
        showNotification('Please fix all validation errors before calculating CGPA!', 'error');
        return;
    }

    // Calculate CGPA
    rows.forEach(row => {
        const gradePoint = parseFloat(row.querySelector('.grade-point-value').textContent) || 0;
        const grade = row.querySelector('.grade-value').textContent;

        if (grade !== '-' && gradePoint >= 0) {
            totalGradePoints += gradePoint;
            validCourses++;
        }
    });

    const cgpa = validCourses > 0 ? (totalGradePoints / validCourses) : 0;

    // Update results with animation
    const totalCoursesElement = document.getElementById('totalCourses');
    const totalGradePointsElement = document.getElementById('totalGradePoints');
    const cgpaResultElement = document.getElementById('cgpaResult');

    // Animate numbers
    animateValue(totalCoursesElement, 0, validCourses, 500);
    animateValue(totalGradePointsElement, 0, totalGradePoints, 500);
    animateValue(cgpaResultElement, 0, cgpa, 500);

    // Add pulse animation to result boxes
    document.querySelectorAll('.result-box').forEach(box => {
        box.style.animation = 'pulse 0.5s';
        setTimeout(() => box.style.animation = '', 500);
    });

    // Show success message
    if (validCourses > 0) {
        let cgpaMessage = "";
        if (cgpa >= 3.75) cgpaMessage = "Outstanding CGPA! You're a star student! 🌟";
        else if (cgpa >= 3.5) cgpaMessage = "Excellent CGPA! Keep shining! ✨";
        else if (cgpa >= 3.0) cgpaMessage = "Good CGPA! You're doing well! 👍";
        else if (cgpa >= 2.5) cgpaMessage = "Average CGPA! Room for improvement! 📈";
        else if (cgpa >= 2.0) cgpaMessage = "Below average. Need to work harder! 💪";
        else cgpaMessage = "Critical! Serious improvement needed! 🚨";

        showNotification(`CGPA calculated: ${cgpa.toFixed(2)} - ${cgpaMessage}`, 'success');
    }
}

function updateFeedback() {
    const feedbackDiv = document.getElementById('courseFeedback');
    const rows = document.querySelectorAll('#courseRows tr');

    let feedbackHTML = '';
    let hasFeedback = false;

    rows.forEach((row, index) => {
        const courseName = row.querySelector('.course-name').value || `Course ${index + 1}`;
        const gradeValue = row.querySelector('.grade-value');
        const message = gradeValue.getAttribute('data-message');
        const grade = gradeValue.textContent;

        if (grade !== '-' && message) {
            hasFeedback = true;
            feedbackHTML += `
                <div class="feedback-item">
                    <strong>${courseName}: ${grade}</strong> - ${message}
                </div>
            `;
        }
    });

    if (hasFeedback) {
        feedbackDiv.innerHTML = feedbackHTML;
    } else {
        feedbackDiv.innerHTML = '<p class="empty-feedback">Enter marks to see motivational feedback</p>';
    }
}

function resetCalculator() {
    if (confirm('Are you sure you want to reset all data?')) {
        // Clear all inputs
        document.querySelectorAll('input').forEach(input => {
            if (input.type !== 'button' && !input.readOnly) {
                input.value = '';
                input.setCustomValidity("");
            }
        });

        // Reset totals
        document.querySelectorAll('.total-marks').forEach(input => {
            input.value = '';
        });

        // Reset grades
        document.querySelectorAll('.grade-value').forEach(span => {
            span.textContent = '-';
            span.setAttribute('data-message', '');
            span.style.color = '';
        });

        document.querySelectorAll('.grade-point-value').forEach(span => {
            span.textContent = '0.00';
        });

        // Reset results display
        document.getElementById('totalCourses').textContent = '0';
        document.getElementById('totalGradePoints').textContent = '0.00';
        document.getElementById('cgpaResult').textContent = '0.00';

        // Clear feedback
        updateFeedback();

        showNotification('All data has been reset successfully!', 'info');
    }
}

// Helper function to animate number changes
function animateValue(element, start, end, duration) {
    const startTime = performance.now();
    const step = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const currentValue = start + (end - start) * progress;
        element.textContent = end === Math.floor(end) ?
            Math.floor(currentValue) :
            currentValue.toFixed(2);

        if (progress < 1) {
            requestAnimationFrame(step);
        }
    };
    requestAnimationFrame(step);
}

// Notification system
function showNotification(message, type) {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification`;

    // Set background based on type
    let bgColor;
    switch(type) {
        case 'success':
            bgColor = 'linear-gradient(135deg, rgba(76, 175, 80, 0.9), rgba(56, 142, 60, 0.9))';
            break;
        case 'error':
            bgColor = 'linear-gradient(135deg, rgba(244, 67, 54, 0.9), rgba(198, 40, 40, 0.9))';
            break;
        case 'warning':
            bgColor = 'linear-gradient(135deg, rgba(255, 152, 0, 0.9), rgba(245, 124, 0, 0.9))';
            break;
        default:
            bgColor = 'linear-gradient(135deg, rgba(33, 150, 243, 0.9), rgba(25, 118, 210, 0.9))';
    }

    notification.style.background = bgColor;
    notification.textContent = message;

    // Add close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '×';
    closeBtn.style.cssText = `
        position: absolute;
        top: 5px;
        right: 10px;
        background: transparent;
        border: none;
        color: white;
        font-size: 24px;
        cursor: pointer;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    closeBtn.onclick = () => notification.remove();

    notification.appendChild(closeBtn);
    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease-in forwards';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Add slideOut animation
const slideOutStyle = document.createElement('style');
slideOutStyle.textContent = `
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(slideOutStyle);