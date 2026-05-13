// 默认数据
let chartData = {
    categories: ["1月", "2月", "3月", "4月", "5月"],
    values: [120, 200, 150, 80, 230]
};

let currentChartType = 'bar';   // 'bar' 或 'pie'
let chartInstance = null;

// DOM 元素
const tableBody = document.getElementById('tableBody');
const addRowBtn = document.getElementById('addRowBtn');
const resetDefaultBtn = document.getElementById('resetDefaultBtn');
const exportPngBtn = document.getElementById('exportPngBtn');
const typeBtns = document.querySelectorAll('.type-btn');

// ---------- 从表格读取最新数据，同步更新 chartData ----------
function fetchDataFromTable() {
    const rows = tableBody.querySelectorAll('tr');
    const newCategories = [];
    const newValues = [];

    for (let i = 0; i < rows.length; i++) {
        const inputs = rows[i].querySelectorAll('input');
        if (inputs.length === 2) {
            let label = inputs[0].value.trim();
            let val = parseFloat(inputs[1].value);
            if (label === "") label = `项目${i+1}`;
            if (isNaN(val)) val = 0;
            newCategories.push(label);
            newValues.push(val);
        }
    }

    // 防止完全无数据
    if (newCategories.length === 0) {
        newCategories.push("示例");
        newValues.push(50);
    }

    chartData.categories = newCategories;
    chartData.values = newValues;
}

function renderTable() {
    tableBody.innerHTML = '';
    for (let i = 0; i < chartData.categories.length; i++) {
        const tr = document.createElement('tr');

        const tdLabel = document.createElement('td');
        const labelInput = document.createElement('input');
        labelInput.type = 'text';
        labelInput.value = chartData.categories[i];
        labelInput.placeholder = '标签';
        tdLabel.appendChild(labelInput);

        const tdValue = document.createElement('td');
        const valueInput = document.createElement('input');
        valueInput.type = 'number';
        valueInput.value = chartData.values[i];
        valueInput.step = '1';
        valueInput.min = '0';
        tdValue.appendChild(valueInput);

        const tdAction = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '🗑️';
        deleteBtn.title = '删除此行';
        deleteBtn.addEventListener('click', () => deleteRow(i));
        tdAction.appendChild(deleteBtn);

        tr.appendChild(tdLabel);
        tr.appendChild(tdValue);
        tr.appendChild(tdAction);
        tableBody.appendChild(tr);

        labelInput.addEventListener('input', () => {
            fetchDataFromTable();
            updateChart();
        });
        valueInput.addEventListener('input', () => {
            if (parseFloat(valueInput.value) < 0) valueInput.value = 0;
            fetchDataFromTable();
            updateChart();
        });
    }
}

function deleteRow(index) {
    chartData.categories.splice(index, 1);
    chartData.values.splice(index, 1);
    renderTable();
    updateChart();
}

// ---------- 增加一行（同时更新内存和表格） ----------
function addNewRow() {
    fetchDataFromTable();   // 确保 chartData 是最新
    const newLabel = `新项${chartData.categories.length + 1}`;
    chartData.categories.push(newLabel);
    chartData.values.push(100);
    renderTable();          // 重新渲染表格（会重新绑定事件）
    updateChart();          // 更新图表
}

// ---------- 重置为默认数据 ----------
function resetToDefault() {
    chartData.categories = ["1月", "2月", "3月", "4月", "5月"];
    chartData.values = [120, 200, 150, 80, 230];
    renderTable();
    updateChart();
}

// ---------- 核心：更新 ECharts 图表（根据当前类型和数据） ----------
function updateChart() {
    if (!chartInstance) {
        const dom = document.getElementById('chartMain');
        if (dom) chartInstance = echarts.init(dom);
        else return;
    }

    // 空数据保护
    if (!chartData.categories.length || !chartData.values.length) {
        chartInstance.setOption({
            title: { text: '暂无数据，请添加类别', left: 'center', top: 'center' },
            series: []
        }, true);
        return;
    }

    const xAxisData = chartData.categories;
    const seriesData = chartData.values;

    if (currentChartType === 'bar') {
        const option = {
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            grid: { top: '12%', left: '8%', right: '5%', bottom: '5%', containLabel: true },
            xAxis: {
                type: 'category',
                data: xAxisData,
                axisLabel: { rotate: xAxisData.length > 5 ? 25 : 0, fontWeight: 500, fontSize: 11 },
                axisLine: { lineStyle: { color: '#88aac7' } }
            },
            yAxis: {
                type: 'value',
                name: '数值',
                nameLocation: 'middle',
                nameGap: 40,
                axisLabel: { fontSize: 11 }
            },
            series: [{
                name: '数值',
                type: 'bar',
                data: seriesData,
                itemStyle: {
                    borderRadius: [6,6,0,0],
                    color: {
                        type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [{ offset: 0, color: '#3b8db0' }, { offset: 1, color: '#2c7da0' }]
                    },
                    shadowBlur: 7,
                    shadowColor: 'rgba(44,125,160,0.2)'
                },
                label: { show: true, position: 'top', fontWeight: 'bold', fontSize: 11 }
            }],
            backgroundColor: 'transparent'
        };
        chartInstance.setOption(option, true);
    } 
    else if (currentChartType === 'pie') {
        const pieData = [];
        for (let i = 0; i < chartData.categories.length; i++) {
            pieData.push({
                name: chartData.categories[i],
                value: chartData.values[i],
                itemStyle: { borderRadius: 8 }
            });
        }
        const option = {
            tooltip: { trigger: 'item', formatter: '{b}: {d}% ({c})' },
            series: [{
                name: '数据占比',
                type: 'pie',
                radius: ['40%', '68%'],
                avoidLabelOverlap: false,
                itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
                label: { show: true, formatter: '{b}: {d}%', fontWeight: 500, fontSize: 11 },
                emphasis: { scale: true, label: { show: true } },
                data: pieData,
                animation: true,
                color: ['#3c8db0', '#5fa3c2', '#83b9d4', '#a8cee6', '#bfdced', '#d9edf7']
            }],
            legend: { orient: 'vertical', left: 'left', itemWidth: 18, itemHeight: 10, textStyle: { fontSize: 11 } }
        };
        chartInstance.setOption(option, true);
    }

    chartInstance.resize();
}

// ---------- 导出图表为 PNG ----------
function exportAsPNG() {
    if (!chartInstance) {
        alert("图表尚未加载完成，请稍后再试");
        return;
    }
    const url = chartInstance.getDataURL({
        type: 'png',
        pixelRatio: 2,
        backgroundColor: '#fff'
    });
    const timestamp = new Date().toISOString().slice(0,19).replace(/:/g, '-');
    const link = document.createElement('a');
    link.download = `QuickChart_${currentChartType}_${timestamp}.png`;
    link.href = url;
    link.click();
}

// ---------- 绑定界面按钮事件 ----------
function bindEvents() {
    addRowBtn.addEventListener('click', () => addNewRow());
    resetDefaultBtn.addEventListener('click', () => resetToDefault());
    exportPngBtn.addEventListener('click', () => exportAsPNG());

    typeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = btn.getAttribute('data-type');
            if (type === 'bar') currentChartType = 'bar';
            else if (type === 'pie') currentChartType = 'pie';

            typeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            updateChart();
        });
    });
}

// ---------- 窗口尺寸变化时图表自适应 ----------
window.addEventListener('resize', () => {
    if (chartInstance) chartInstance.resize();
});

// ---------- 初始化 ----------
function init() {
    renderTable();
    const chartDom = document.getElementById('chartMain');
    chartInstance = echarts.init(chartDom);
    updateChart();
    bindEvents();
}

// 启动应用
window.addEventListener('DOMContentLoaded', init);