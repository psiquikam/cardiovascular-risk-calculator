// Variables globales
let currentModel = 'SCORE2';
let riskChart = null;

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    // Configurar eventos
    document.getElementById('model-score2').addEventListener('click', () => switchModel('SCORE2'));
    document.getElementById('model-ascvd').addEventListener('click', () => switchModel('ASCVD'));
    document.getElementById('patient-form').addEventListener('submit', calculateRisk);
    
    // Inicializar gráfico
    initChart();
});

// Cambiar entre modelos
function switchModel(model) {
    currentModel = model;
    
    // Actualizar UI
    if (model === 'SCORE2') {
        document.getElementById('model-score2').classList.add('active');
        document.getElementById('model-ascvd').classList.remove('active');
        document.getElementById('ascvd-fields').classList.add('hidden');
    } else {
        document.getElementById('model-ascvd').classList.add('active');
        document.getElementById('model-score2').classList.remove('active');
        document.getElementById('ascvd-fields').classList.remove('hidden');
    }
    
    // Resetear resultados
    resetResults();
}

// Calcular riesgo
function calculateRisk(e) {
    e.preventDefault();
    
    // Obtener datos del formulario
    const formData = {
        model: currentModel,
        age: parseInt(document.getElementById('age').value),
        sex: document.getElementById('sex').value,
        systolic_bp: parseInt(document.getElementById('systolic_bp').value),
        total_cholesterol: parseInt(document.getElementById('total_cholesterol').value),
        hdl_cholesterol: parseInt(document.getElementById('hdl_cholesterol').value),
        is_smoker: document.getElementById('is_smoker').checked,
        has_diabetes: document.getElementById('has_diabetes').checked,
        race: document.getElementById('race').value,
        on_htn_treatment: document.getElementById('on_htn_treatment').checked
    };
    
    // Validar datos básicos
    if (!formData.age || !formData.systolic_bp || !formData.total_cholesterol || !formData.hdl_cholesterol) {
        alert('Por favor, complete todos los campos requeridos.');
        return;
    }
    
    // Calcular riesgo según el modelo
    let riskResult;
    if (formData.model === 'SCORE2') {
        riskResult = calculateRiskSCORE2(formData);
    } else {
        riskResult = calculateRiskASCVD(formData);
    }
    
    // Mostrar resultados
    showResults(riskResult);
}

// Cálculo simplificado de SCORE2
function calculateRiskSCORE2(data) {
    let riskPoints = 0;
    const age = data.age;
    const sbp = data.systolic_bp;
    const total_cholesterol = data.total_cholesterol;
    
    // Puntos por edad
    if (age > 60) riskPoints += 2;
    else if (age > 50) riskPoints += 1;
    
    // Puntos por presión arterial
    if (sbp > 160) riskPoints += 2;
    else if (sbp > 140) riskPoints += 1;
    
    // Puntos por colesterol
    if (total_cholesterol > 240) riskPoints += 1;
    
    // Factores de riesgo
    if (data.is_smoker) riskPoints += 2;
    if (data.sex === 'male') riskPoints += 1;
    if (data.has_diabetes) riskPoints += 2;
    
    // Calcular porcentaje
    const risk_percentage = (riskPoints * 2.5).toFixed(1);
    
    // Determinar categoría
    let risk_category = 'Bajo';
    if (risk_percentage >= 5 && risk_percentage < 10) risk_category = 'Moderado';
    if (risk_percentage >= 10 && risk_percentage < 20) risk_category = 'Alto';
    if (risk_percentage >= 20) risk_category = 'Muy Alto';
    
    return { risk_percentage, risk_category };
}

// Cálculo simplificado de ASCVD
function calculateRiskASCVD(data) {
    let riskPoints = 0;
    const age = data.age;
    const sbp = data.systolic_bp;
    const total_cholesterol = data.total_cholesterol;
    const hdl_cholesterol = data.hdl_cholesterol;
    
    // Puntos por edad
    if (age > 55) riskPoints += 2;
    
    // Puntos por raza
    if (data.race === 'african_american') riskPoints += 1;
    
    // Puntos por presión arterial
    if (sbp > 150 && data.on_htn_treatment) riskPoints += 2;
    else if (sbp > 150) riskPoints += 1;
    
    // Puntos por colesterol
    if (total_cholesterol > 220) riskPoints += 1;
    if (hdl_cholesterol < 40) riskPoints += 1;
    
    // Factores de riesgo
    if (data.is_smoker) riskPoints += 2;
    if (data.has_diabetes) riskPoints += 2;
    
    // Calcular porcentaje
    const risk_percentage = (riskPoints * 3).toFixed(1);
    
    // Determinar categoría
    let risk_category = 'Bajo';
    if (risk_percentage >= 7.5 && risk_percentage < 15) risk_category = 'Moderado';
    if (risk_percentage >= 15 && risk_percentage < 25) risk_category = 'Alto';
    if (risk_percentage >= 25) risk_category = 'Muy Alto';
    
    return { risk_percentage, risk_category };
}

// Mostrar resultados
function showResults(result) {
    // Actualizar elementos de texto
    document.getElementById('risk-percentage').textContent = `${result.risk_percentage}%`;
    document.getElementById('risk-category').textContent = result.risk_category;
    
    // Actualizar clase de categoría
    const riskCategoryElement = document.getElementById('risk-category');
    riskCategoryElement.className = '';
    if (result.risk_category === 'Bajo') {
        riskCategoryElement.classList.add('risk-low');
    } else if (result.risk_category === 'Moderado') {
        riskCategoryElement.classList.add('risk-moderate');
    } else if (result.risk_category === 'Alto') {
        riskCategoryElement.classList.add('risk-high');
    } else {
        riskCategoryElement.classList.add('risk-very-high');
    }
    
    // Actualizar interpretación
    updateInterpretation(result);
    
    // Actualizar recomendaciones
    updateRecommendations(result);
    
    // Actualizar gráfico
    updateChart(parseFloat(result.risk_percentage));
    
    // Mostrar resultados
    document.getElementById('result-container').classList.remove('hidden');
    document.getElementById('empty-state').classList.add('hidden');
}

// Actualizar interpretación según el riesgo
function updateInterpretation(result) {
    const percentage = parseFloat(result.risk_percentage);
    let interpretation = '';
    
    if (result.risk_category === 'Bajo') {
        interpretation = `El riesgo cardiovascular bajo (${percentage}%) indica una probabilidad menor al 5% de sufrir un evento cardiovascular en los próximos 10 años. Se recomienda continuar con hábitos saludables y controles médicos periódicos.`;
    } else if (result.risk_category === 'Moderado') {
        interpretation = `El riesgo cardiovascular moderado (${percentage}%) indica una probabilidad entre 5-10% de sufrir un evento cardiovascular en los próximos 10 años. Se recomienda implementar cambios en el estilo de vida y considerar evaluación médica adicional.`;
    } else if (result.risk_category === 'Alto') {
        interpretation = `El riesgo cardiovascular alto (${percentage}%) indica una probabilidad entre 10-20% de sufrir un evento cardiovascular en los próximos 10 años. Se recomienda intervención médica inmediata, cambios en el estilo de vida y posible tratamiento farmacológico.`;
    } else {
        interpretation = `El riesgo cardiovascular muy alto (${percentage}%) indica una probabilidad mayor al 20% de sufrir un evento cardiovascular en los próximos 10 años. Requiere atención médica urgente, evaluación integral y tratamiento intensivo para reducir factores de riesgo.`;
    }
    
    document.getElementById('risk-interpretation').textContent = interpretation;
}

// Actualizar recomendaciones según el riesgo
function updateRecommendations(result) {
    let recommendationsHTML = '';
    
    // Recomendaciones comunes
    recommendationsHTML += `
        <li><i class="fas fa-check-circle"></i> Control médico regular cada 6 meses</li>
        <li><i class="fas fa-check-circle"></i> Dieta mediterránea rica en frutas y vegetales</li>
    `;
    
    // Recomendaciones específicas
    if (result.risk_category === 'Bajo') {
        recommendationsHTML += `
            <li><i class="fas fa-check-circle"></i> Actividad física moderada 150 minutos/semana</li>
            <li><i class="fas fa-check-circle"></i> Mantener peso saludable (IMC 18.5-24.9)</li>
        `;
    } else if (result.risk_category === 'Moderado') {
        recommendationsHTML += `
            <li><i class="fas fa-check-circle"></i> Actividad física intensa 150-300 minutos/semana</li>
            <li><i class="fas fa-check-circle"></i> Evaluación de lípidos cada 3 meses</li>
            <li><i class="fas fa-check-circle"></i> Considerar tratamiento con estatinas</li>
        `;
    } else if (result.risk_category === 'Alto') {
        recommendationsHTML += `
            <li><i class="fas fa-check-circle"></i> Iniciar tratamiento farmacológico inmediato</li>
            <li><i class="fas fa-check-circle"></i> Control de presión arterial semanal</li>
            <li><i class="fas fa-check-circle"></i> Programa de rehabilitación cardiovascular</li>
        `;
    } else {
        recommendationsHTML += `
            <li><i class="fas fa-check-circle"></i> Tratamiento farmacológico intensivo inmediato</li>
            <li><i class="fas fa-check-circle"></i> Evaluación cardiológica completa urgente</li>
            <li><i class="fas fa-check-circle"></i> Monitoreo continuo de parámetros vitales</li>
            <li><i class="fas fa-check-circle"></i> Plan de reducción de riesgo personalizado</li>
        `;
    }
    
    document.getElementById('risk-recommendations').innerHTML = recommendationsHTML;
}

// Inicializar gráfico
function initChart() {
    const ctx = document.getElementById('risk-chart').getContext('2d');
    riskChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Riesgo cardiovascular', 'Sin riesgo'],
            datasets: [{
                data: [0, 100],
                backgroundColor: ['#e5e7eb', '#f3f4f6'],
                borderColor: ['#fff', '#fff'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: {
                            size: 14
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.parsed}%`;
                        }
                    }
                }
            }
        }
    });
}

// Actualizar gráfico con el riesgo calculado
function updateChart(riskValue) {
    riskChart.data.datasets[0].data = [riskValue, 100 - riskValue];
    
    // Actualizar colores según categoría
    if (riskValue < 5) {
        riskChart.data.datasets[0].backgroundColor = ['#10b981', '#d1fae5'];
    } else if (riskValue < 10) {
        riskChart.data.datasets[0].backgroundColor = ['#f59e0b', '#fef3c7'];
    } else if (riskValue < 20) {
        riskChart.data.datasets[0].backgroundColor = ['#f97316', '#ffedd5'];
    } else {
        riskChart.data.datasets[0].backgroundColor = ['#ef4444', '#fee2e2'];
    }
    
    riskChart.update();
}

// Resetear resultados
function resetResults() {
    document.getElementById('result-container').classList.add('hidden');
    document.getElementById('empty-state').classList.remove('hidden');
}