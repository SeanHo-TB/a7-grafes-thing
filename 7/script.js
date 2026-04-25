// W3.5 Activity 7: Data Visualization with Chart.js
// Learning Objectives: Transform API data into visual charts

class DataVisualizationManager {
    constructor() {
        this.charts = {};
        this.apiData = {};
        this.realTimeInterval = null;
        this.initializeEventListeners();
        this.initializeCharts();
        
        this.loadSavedColors();
        if (this.charts.weather) this.updateChartColor('weather', this.chartColors.weather);
        if (this.charts.stock) this.updateChartColor('stock', this.chartColors.stock);
        if (this.charts.user) this.updateChartColor('user', this.chartColors.user);
        if (this.charts.performance) this.updateChartColor('performance', this.chartColors.performance);
        
        if (this.charts.user) {
            this.charts.user.options.plugins.tooltip = {
                callbacks: {
                    label: function(context) {
                        let label = context.label || '';
                        if (label) label += ': ';
                        const chart = context.chart;
                        const dataset = context.dataset;
                        const total = dataset.data.reduce((acc, val, i) => {
                            if (chart.getDataVisibility(i)) return acc + val;
                            return acc;
                        }, 0);
                        const value = dataset.data[context.dataIndex];
                        const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                        return `${label}${value} (${percentage}%)`;
                    }
                }
            };
            this.charts.user.update();
        }
    }

    loadSavedColors() {
        this.chartColors = {
            weather: localStorage.getItem('weatherColor') || '#4CAF50',
            stock: localStorage.getItem('stockColor') || '#36A2EB',
            user: localStorage.getItem('userColor') || '#FF6384',
            performance: localStorage.getItem('performanceColor') || '#ff6384'
        };
        
        if(document.getElementById('weatherColorPicker')) document.getElementById('weatherColorPicker').value = this.chartColors.weather;
        if(document.getElementById('stockColorPicker')) document.getElementById('stockColorPicker').value = this.chartColors.stock;
        if(document.getElementById('userColorPicker')) document.getElementById('userColorPicker').value = this.chartColors.user;
        if(document.getElementById('performanceColorPicker')) document.getElementById('performanceColorPicker').value = this.chartColors.performance;
    }

    hexToRgba(hex, alpha) {
        if (!hex) return `rgba(0,0,0,${alpha})`;
        let r = parseInt(hex.slice(1, 3), 16),
            g = parseInt(hex.slice(3, 5), 16),
            b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    generateColorPalette(baseHex, count) {
        const colors = [];
        for (let i = 0; i < count; i++) {
            const alpha = Math.max(0.2, 1 - (i * (0.8 / count)));
            colors.push(this.hexToRgba(baseHex, alpha));
        }
        return colors;
    }

    updateChartColor(chartType, color) {
        this.chartColors[chartType] = color;
        localStorage.setItem(`${chartType}Color`, color);
        
        const chart = this.charts[chartType];
        if (!chart) return;

        if (chartType === 'weather' && chart.data.datasets.length > 0) {
            chart.data.datasets[0].borderColor = color;
            chart.data.datasets[0].backgroundColor = this.hexToRgba(color, 0.1);
        } else if (chartType === 'stock' && chart.data.datasets.length > 0) {
            const dataLen = chart.data.datasets[0].data.length || 5;
            const colors = this.generateColorPalette(color, dataLen);
            chart.data.datasets[0].backgroundColor = colors;
            chart.data.datasets[0].borderColor = colors;
        } else if (chartType === 'user' && chart.data.datasets.length > 0) {
            const dataLen = chart.data.datasets[0].data.length || 3;
            const colors = this.generateColorPalette(color, dataLen);
            chart.data.datasets[0].backgroundColor = colors;
        } else if (chartType === 'performance' && chart.data.datasets.length > 0) {
            chart.data.datasets[0].backgroundColor = this.hexToRgba(color, 0.2);
            chart.data.datasets[0].borderColor = color;
            chart.data.datasets[0].pointBackgroundColor = color;
            chart.data.datasets[0].pointHoverBorderColor = color;
        }
        chart.update();
    }

    resetColors() {
        localStorage.removeItem('weatherColor');
        localStorage.removeItem('stockColor');
        localStorage.removeItem('userColor');
        localStorage.removeItem('performanceColor');
        this.loadSavedColors();
        
        if (this.charts.weather) this.updateChartColor('weather', this.chartColors.weather);
        if (this.charts.stock) this.updateChartColor('stock', this.chartColors.stock);
        if (this.charts.user) this.updateChartColor('user', this.chartColors.user);
        if (this.charts.performance) this.updateChartColor('performance', this.chartColors.performance);
        this.updateStatus('Colors reset to default', 'info');
    }

    toggleRealTimeUpdates() {
        const btn = document.getElementById('toggleRealTime');
        if (this.realTimeInterval) {
            clearInterval(this.realTimeInterval);
            this.realTimeInterval = null;
            if (btn) {
                btn.textContent = 'Start Real-Time';
                btn.classList.remove('btn-danger');
                btn.classList.add('btn-primary');
            }
            this.updateStatus('Real-time updates stopped', 'info');
        } else {
            if (!this.apiData.weather || !this.apiData.weather.temperature || this.apiData.weather.temperature.length === 0) {
                this.updateStatus('Please load weather data first', 'error');
                return;
            }
            this.realTimeInterval = setInterval(() => this.updateWeatherDataRealTime(), 5000);
            if (btn) {
                btn.textContent = 'Stop Real-Time';
                btn.classList.remove('btn-primary');
                btn.classList.add('btn-danger');
            }
            this.updateStatus('Real-time updates started', 'success');
        }
    }

    updateWeatherDataRealTime() {
        if (!this.apiData.weather || !this.apiData.weather.temperature) return;
        
        const data = this.apiData.weather;
        data.temperature = data.temperature.map(temp => {
            return parseFloat((Math.max(0, temp + (Math.random() * 4 - 2))).toFixed(1)); 
        });
        
        this.updateWeatherChart(data);
        console.log('Real-time weather update:', new Date().toISOString());
    }

    initializeEventListeners() {
        document.getElementById('loadWeatherData').addEventListener('click', () => this.loadWeatherData());
        document.getElementById('loadStockData').addEventListener('click', () => this.loadStockData());
        document.getElementById('loadUserData').addEventListener('click', () => this.loadUserData());
        document.getElementById('clearCharts').addEventListener('click', () => this.clearAllCharts());

        const toggleBtn = document.getElementById('toggleRealTime');
        if (toggleBtn) toggleBtn.addEventListener('click', () => this.toggleRealTimeUpdates());

        if(document.getElementById('weatherColorPicker')) document.getElementById('weatherColorPicker').addEventListener('input', (e) => this.updateChartColor('weather', e.target.value));
        if(document.getElementById('stockColorPicker')) document.getElementById('stockColorPicker').addEventListener('input', (e) => this.updateChartColor('stock', e.target.value));
        if(document.getElementById('userColorPicker')) document.getElementById('userColorPicker').addEventListener('input', (e) => this.updateChartColor('user', e.target.value));
        if(document.getElementById('performanceColorPicker')) document.getElementById('performanceColorPicker').addEventListener('input', (e) => this.updateChartColor('performance', e.target.value));
        
        const resetColorsBtn = document.getElementById('resetColors');
        if (resetColorsBtn) resetColorsBtn.addEventListener('click', () => this.resetColors());
        
        if(document.getElementById('sortAZ')) document.getElementById('sortAZ').addEventListener('click', () => this.sortStockChart('az'));
        if(document.getElementById('sortZA')) document.getElementById('sortZA').addEventListener('click', () => this.sortStockChart('za'));
        if(document.getElementById('sortPrice')) document.getElementById('sortPrice').addEventListener('click', () => this.sortStockChart('price'));
        
        if(document.getElementById('filterAll')) document.getElementById('filterAll').addEventListener('click', () => this.filterUserChart('all'));
        if(document.getElementById('filter15')) document.getElementById('filter15').addEventListener('click', () => this.filterUserChart('15'));
        
        if(document.getElementById('downloadWeather')) document.getElementById('downloadWeather').addEventListener('click', () => this.downloadChart('weather'));
        if(document.getElementById('downloadStock')) document.getElementById('downloadStock').addEventListener('click', () => this.downloadChart('stock'));
        if(document.getElementById('downloadUser')) document.getElementById('downloadUser').addEventListener('click', () => this.downloadChart('user'));
        if(document.getElementById('downloadPerformance')) document.getElementById('downloadPerformance').addEventListener('click', () => this.downloadChart('performance'));
    }

    sortStockChart(type) {
        if (!this.apiData.stocks || !this.charts.stock) return;
        
        const chart = this.charts.stock;
        const dataset = chart.data.datasets[0];
        if (!dataset.data || dataset.data.length === 0) return;
        
        const combined = chart.data.labels.map((label, index) => ({
            label: label,
            price: dataset.data[index],
            bgColor: Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor[index] : dataset.backgroundColor,
            borderColor: Array.isArray(dataset.borderColor) ? dataset.borderColor[index] : dataset.borderColor
        }));
        
        if (type === 'az') combined.sort((a, b) => a.label.localeCompare(b.label));
        else if (type === 'za') combined.sort((a, b) => b.label.localeCompare(a.label));
        else if (type === 'price') combined.sort((a, b) => b.price - a.price);
        
        chart.data.labels = combined.map(item => item.label);
        dataset.data = combined.map(item => item.price);
        if (Array.isArray(dataset.backgroundColor)) {
            dataset.backgroundColor = combined.map(item => item.bgColor);
            dataset.borderColor = combined.map(item => item.borderColor);
        }
        
        chart.update();
        this.updateStatus(`Stock data sorted`, 'success');
        
        ['sortAZ', 'sortZA', 'sortPrice'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.classList.remove('btn-primary');
            if (btn) btn.classList.add('btn-secondary');
        });
        const activeMap = {'az': 'sortAZ', 'za': 'sortZA', 'price': 'sortPrice'};
        const activeBtn = document.getElementById(activeMap[type]);
        if (activeBtn) {
            activeBtn.classList.remove('btn-secondary');
            activeBtn.classList.add('btn-primary');
        }
    }

    filterUserChart(type) {
        if (!this.apiData.users || !this.charts.user) return;
        
        const chart = this.charts.user;
        const dataset = chart.data.datasets[0];
        if (!dataset.data || dataset.data.length === 0) return;
        
        const total = dataset.data.reduce((a, b) => a + b, 0);
        
        dataset.data.forEach((val, i) => {
            if (type === '15') {
                const percentage = (val / total) * 100;
                const isVisible = percentage > 15;
                if (isVisible && !chart.getDataVisibility(i)) chart.toggleDataVisibility(i);
                if (!isVisible && chart.getDataVisibility(i)) chart.toggleDataVisibility(i);
            } else {
                if (!chart.getDataVisibility(i)) chart.toggleDataVisibility(i);
            }
        });
        
        chart.update();
        this.updateStatus(type === '15' ? 'Showing segments >15%' : 'Showing all segments', 'success');
        
        ['filterAll', 'filter15'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.classList.remove('btn-primary');
            if (btn) btn.classList.add('btn-accent');
        });
        const activeMap = {'all': 'filterAll', '15': 'filter15'};
        const activeBtn = document.getElementById(activeMap[type]);
        if (activeBtn) {
            activeBtn.classList.remove('btn-accent');
            activeBtn.classList.add('btn-primary');
        }
    }

    downloadChart(chartType) {
        const chart = this.charts[chartType];
        if (!chart) return;
        
        const base64Image = chart.toBase64Image();
        
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `chart-${chartType}-${timestamp}.png`;
        
        const link = document.createElement('a');
        link.href = base64Image;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.updateStatus(`Downloaded ${chartType} chart`, 'success');
    }

    initializeCharts() {
        // Initialize empty charts with default configurations
        this.initializeWeatherChart();
        this.initializeStockChart();
        this.initializeUserChart();
        this.initializePerformanceChart();
    }

    updateStatus(message, type = 'info') {
        const statusElement = document.getElementById('status');
        const indicator = statusElement.querySelector('.status-indicator');

        indicator.textContent = message;
        indicator.className = `status-indicator ${type}`;

        // Auto-clear status after 3 seconds
        setTimeout(() => {
            indicator.textContent = 'Ready';
            indicator.className = 'status-indicator';
        }, 3000);
    }

    async loadWeatherData() {
        this.updateStatus('Loading weather data...', 'loading');

        try {
            // Simulate API call with mock weather data
            const weatherData = await this.simulateWeatherAPI();
            this.apiData.weather = weatherData;

            this.updateWeatherChart(weatherData);
            this.updateDataPreview('Weather', weatherData);
            this.updateStatus('Weather data loaded successfully!', 'success');

        } catch (error) {
            console.error('Weather data loading failed:', error);
            this.updateStatus('Failed to load weather data', 'error');
        }
    }

    async loadStockData() {
        this.updateStatus('Loading stock data...', 'loading');

        try {
            // Simulate API call with mock stock data
            const stockData = await this.simulateStockAPI();
            this.apiData.stocks = stockData;

            this.updateStockChart(stockData);
            this.updateDataPreview('Stocks', stockData);
            this.updateStatus('Stock data loaded successfully!', 'success');

        } catch (error) {
            console.error('Stock data loading failed:', error);
            this.updateStatus('Failed to load stock data', 'error');
        }
    }

    async loadUserData() {
        // TODO 4: Real-Time Chart Updates with Multiple Charts (Hard)
        // OBJECTIVE: Load data from API and update multiple charts simultaneously
        //
        // WHAT YOU NEED TO DO:
        // 1. Show loading status while fetching data
        // 2. Call simulateUserAPI() to get mock user analytics data
        // 3. Store the data in this.apiData.users
        // 4. Update TWO charts with the data:
        //    - User demographics chart (updateUserChart)
        //    - Performance radar chart (updatePerformanceChart)
        // 5. Update the data preview pane
        // 6. Show success status when complete
        // 7. Handle errors gracefully with try-catch
        //
        // SUCCESS CRITERIA:
        // ✅ Click "Load User Data" and see loading indicator
        // ✅ Doughnut chart updates with Desktop/Mobile/Tablet percentages
        // ✅ Radar chart updates with 5 performance metrics
        // ✅ Data preview shows raw JSON data
        // ✅ Status indicator shows "User data loaded successfully!"
        // ✅ If error occurs, shows friendly error message
        //
        // HINTS:
        // - Use updateStatus() to show loading/success/error states
        // - API returns nested data: { demographics: {...}, performance: {...} }
        // - Update demographic chart with userData (full object)
        // - Update performance chart with userData.performance (nested object)
        // - Always wrap API calls in try-catch for error handling
        //
        // REAL-WORLD APPLICATION:
        // - Admin dashboards loading multiple metrics at once
        // - Analytics platforms showing real-time user behavior
        // - Business intelligence tools displaying KPIs
        //
        // DEBUGGING TIPS:
        // - console.log(userData) to see the data structure
        // - Check browser Network tab to see simulated API timing
        // - Verify both charts update by watching their animations
        //
        // RESOURCES:
        // - MDN Async/Await: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function

        this.updateStatus('Loading user analytics...', 'loading');

        try {
            // Simulate API call with mock user data
            const userData = await this.simulateUserAPI();
            this.apiData.users = userData;

            this.updateUserChart(userData);
            this.updatePerformanceChart(userData.performance);
            this.updateDataPreview('Users', userData);
            this.updateStatus('User data loaded successfully!', 'success');

        } catch (error) {
            console.error('User data loading failed:', error);
            this.updateStatus('Failed to load user data', 'error');
        }
    }

    // Mock API Simulators
    async simulateWeatherAPI() {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const temperatures = [];
        const humidity = [];

        for (let i = 0; i < 7; i++) {
            temperatures.push(Math.floor(Math.random() * 20) + 15); // 15-35°C
            humidity.push(Math.floor(Math.random() * 40) + 30); // 30-70%
        }

        return {
            labels: days,
            temperature: temperatures,
            humidity: humidity,
            location: 'Sample City',
            timestamp: new Date().toISOString()
        };
    }

    async simulateStockAPI() {
        await new Promise(resolve => setTimeout(resolve, 800));

        const companies = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'];
        const prices = companies.map(() => Math.floor(Math.random() * 200) + 100);
        const changes = companies.map(() => (Math.random() - 0.5) * 10);

        return {
            labels: companies,
            prices: prices,
            changes: changes,
            timestamp: new Date().toISOString()
        };
    }

    async simulateUserAPI() {
        await new Promise(resolve => setTimeout(resolve, 1200));

        return {
            demographics: {
                labels: ['Desktop', 'Mobile', 'Tablet'],
                data: [45, 40, 15]
            },
            activity: {
                labels: ['Active', 'Inactive', 'New'],
                data: [60, 25, 15]
            },
            performance: {
                labels: ['Speed', 'Reliability', 'Usability', 'Security', 'Scalability'],
                data: [85, 92, 78, 88, 75]
            },
            timestamp: new Date().toISOString()
        };
    }

    // Chart Initialization Methods
    initializeWeatherChart() {
        // TODO 1: Create a Line Chart for Weather Data (Easy)
        // OBJECTIVE: Initialize a Chart.js line chart to display temperature and humidity trends
        //
        // WHAT YOU NEED TO DO:
        // 1. Get the 2D context from the canvas element with id 'weatherChart'
        // 2. Create a new Chart instance with type 'line'
        // 3. Configure two datasets:
        //    - Dataset 1: Temperature (green color #4CAF50)
        //    - Dataset 2: Humidity (blue color #2196F3)
        // 4. Set up responsive options with title and legend
        //
        // SUCCESS CRITERIA:
        // ✅ Empty line chart appears in the "Weather Trends" section
        // ✅ Chart has proper title "Weather Trends"
        // ✅ Two dataset labels show in legend: "Temperature (°C)" and "Humidity (%)"
        // ✅ Chart is responsive (resizes with window)
        //
        // HINTS:
        // - Use document.getElementById('weatherChart').getContext('2d')
        // - Chart.js syntax: new Chart(ctx, { type: 'line', data: {...}, options: {...} })
        // - Start with empty arrays for labels and data: []
        // - Set tension: 0.4 for smooth curves
        //
        // RESOURCES:
        // - Chart.js Line Charts: https://www.chartjs.org/docs/latest/charts/line.html
        // - Chart.js Getting Started: https://www.chartjs.org/docs/latest/getting-started/

        const ctx = document.getElementById('weatherChart').getContext('2d');
        this.charts.weather = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Temperature (°C)',
                    data: [],
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Humidity (%)',
                    data: [],
                    borderColor: '#2196F3',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    tension: 0.4,
                    fill: false
                }]
            },
            options: {
                // BEST PRACTICE: Responsive Design for Data
                // How should charts behave on mobile devices?
                // Consider: Touch interactions, screen real estate
                // Research: Mobile-first data visualization principles
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Weather Trends'
                    },
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeStockChart() {
        // TODO 3: Implement Multiple Chart Types - Bar Chart (Medium)
        // OBJECTIVE: Create a bar chart to compare stock prices across different companies
        //
        // WHAT YOU NEED TO DO:
        // 1. Get the 2D context from canvas element with id 'stockChart'
        // 2. Create a Chart instance with type 'bar'
        // 3. Configure one dataset with colorful bars (5 different colors provided)
        // 4. Set up options: responsive, title "Stock Prices", legend hidden
        // 5. Configure y-axis to begin at zero
        //
        // SUCCESS CRITERIA:
        // ✅ Empty bar chart appears in the "Stock Prices" section
        // ✅ Chart is ready to display 5 different colored bars
        // ✅ Y-axis starts at zero (important for comparing values)
        // ✅ Legend is hidden (not needed for single dataset)
        //
        // HINTS:
        // - Bar charts are perfect for comparing discrete categories (companies)
        // - Use different colors for each bar to make them distinguishable
        // - backgroundColor is an array: ['color1', 'color2', ...]
        // - Set legend.display: false since we only have one dataset
        //
        // KEY LEARNING: When to use Bar vs Line charts?
        // - Bar charts: Comparing categories (companies, products, countries)
        // - Line charts: Showing trends over time (temperature, stock history)
        //
        // RESOURCES:
        // - Chart.js Bar Charts: https://www.chartjs.org/docs/latest/charts/bar.html

        const ctx = document.getElementById('stockChart').getContext('2d');
        this.charts.stock = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Stock Price ($)',
                    data: [],
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
                    ],
                    borderColor: [
                        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Stock Prices'
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    initializeUserChart() {
        // TODO 3 (CONTINUED): Implement Doughnut Chart (Medium)
        // OBJECTIVE: Create a doughnut chart to show proportional data (user demographics)
        //
        // WHAT YOU NEED TO DO:
        // 1. Get the 2D context from canvas element with id 'userChart'
        // 2. Create a Chart instance with type 'doughnut'
        // 3. Configure one dataset with 3 colors (for Desktop, Mobile, Tablet)
        // 4. Set borderColor to white (#fff) for clean separation between segments
        // 5. Position legend at bottom
        //
        // SUCCESS CRITERIA:
        // ✅ Empty doughnut chart appears in the "User Demographics" section
        // ✅ Chart is ready to display 3 segments with different colors
        // ✅ Legend positioned at bottom showing category labels
        // ✅ White borders separate segments clearly
        //
        // HINTS:
        // - Doughnut charts are perfect for showing parts of a whole (percentages)
        // - Similar to pie charts but with a hole in the center (modern look)
        // - backgroundColor array must match number of data points
        // - Legend.position options: 'top', 'bottom', 'left', 'right'
        //
        // KEY LEARNING: When to use Doughnut/Pie charts?
        // - Use for: Showing proportions (market share, demographics, distribution)
        // - Don't use for: More than 5-6 categories (becomes hard to read)
        // - Don't use for: Comparing exact values (use bar chart instead)
        //
        // RESOURCES:
        // - Chart.js Doughnut & Pie Charts: https://www.chartjs.org/docs/latest/charts/doughnut.html

        const ctx = document.getElementById('userChart').getContext('2d');
        this.charts.user = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#FF6384', '#36A2EB', '#FFCE56'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'User Demographics'
                    },
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    initializePerformanceChart() {
        const ctx = document.getElementById('performanceChart').getContext('2d');
        this.charts.performance = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Performance Score',
                    data: [],
                    fill: true,
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderColor: 'rgb(255, 99, 132)',
                    pointBackgroundColor: 'rgb(255, 99, 132)',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgb(255, 99, 132)'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'System Performance'
                    }
                },
                scales: {
                    r: {
                        angleLines: {
                            display: false
                        },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                }
            }
        });
    }

    // Chart Update Methods
    updateWeatherChart(data) {
        // TODO 2: Transform and Update Chart Data (Medium)
        // OBJECTIVE: Learn how to transform raw API data into chart-compatible format
        //
        // WHAT YOU NEED TO DO:
        // 1. Update the chart's labels array with data.labels (day names)
        // 2. Update dataset[0].data with temperature values
        // 3. Update dataset[1].data with humidity values
        // 4. Call chart.update() to re-render the chart
        //
        // SUCCESS CRITERIA:
        // ✅ Click "Load Weather Data" button and see populated line chart
        // ✅ Chart displays 7 days of data (Mon-Sun)
        // ✅ Green line shows temperature values (15-35°C range)
        // ✅ Blue line shows humidity values (30-70% range)
        // ✅ Chart animates smoothly when data loads
        //
        // HINTS:
        // - Access chart instance via: this.charts.weather
        // - Data structure: { labels: [...], temperature: [...], humidity: [...] }
        // - Update syntax: chart.data.labels = newLabels
        // - Always call chart.update() after modifying data
        //
        // DEBUGGING TIP:
        // - Use console.log(data) to see the structure of incoming API data
        // - Check that array lengths match: labels.length === temperature.length === humidity.length
        //
        // RESOURCES:
        // - Chart.js Updating Charts: https://www.chartjs.org/docs/latest/developers/updates.html

        this.charts.weather.data.labels = data.labels;
        this.charts.weather.data.datasets[0].data = data.temperature;
        this.charts.weather.data.datasets[1].data = data.humidity;
        this.charts.weather.update();
    }

    updateStockChart(data) {
        this.charts.stock.data.labels = data.labels;
        this.charts.stock.data.datasets[0].data = data.prices;
        this.charts.stock.update();
    }

    updateUserChart(data) {
        this.charts.user.data.labels = data.demographics.labels;
        this.charts.user.data.datasets[0].data = data.demographics.data;
        this.charts.user.update();
    }

    updatePerformanceChart(data) {
        this.charts.performance.data.labels = data.labels;
        this.charts.performance.data.datasets[0].data = data.data;
        this.charts.performance.update();
    }

    updateDataPreview(type, data) {
        const preview = document.getElementById('dataPreview');
        preview.textContent = `${type} Data:\n\n${JSON.stringify(data, null, 2)}`;
    }

    clearAllCharts() {
        if (this.realTimeInterval) {
            this.toggleRealTimeUpdates();
        }
        
        Object.values(this.charts).forEach(chart => {
            chart.data.labels = [];
            chart.data.datasets.forEach(dataset => {
                dataset.data = [];
            });
            chart.update();
        });

        document.getElementById('dataPreview').textContent = 'All charts cleared. Click a button above to load data...';
        this.updateStatus('All charts cleared', 'info');
    }

    // TODO 5: Interactive Chart Features (Hard)
    // OBJECTIVE: Add advanced interactivity like tooltips, animations, and hover effects
    //
    // WHAT YOU COULD ADD:
    // 1. Custom Tooltips:
    //    - Show additional context when hovering over data points
    //    - Format numbers with currency symbols, percentages, units
    //    - Add custom HTML content to tooltips
    //
    // 2. Click Handlers:
    //    - Add onClick events to chart segments/bars/points
    //    - Show detailed data modal when clicking a point
    //    - Filter or drill down into specific data categories
    //
    // 3. Animation Customization:
    //    - Change animation duration (default: 1000ms)
    //    - Add animation easing (linear, easeInOut, etc.)
    //    - Stagger animations for multiple datasets
    //
    // 4. Hover Effects:
    //    - Change colors on hover
    //    - Increase size of hovered elements
    //    - Show/hide additional information
    //
    // 5. Export Features:
    //    - Add "Download Chart as PNG" button
    //    - Export data to CSV
    //    - Print-friendly chart layouts
    //
    // SUCCESS CRITERIA:
    // ✅ Choose ONE feature to implement from the list above
    // ✅ Feature works smoothly without errors
    // ✅ Enhances user experience in a meaningful way
    // ✅ Code is well-documented with comments
    //
    // EXAMPLE: Custom Tooltip Implementation
    // Add to chart options:
    // ```javascript
    // plugins: {
    //     tooltip: {
    //         callbacks: {
    //             label: function(context) {
    //                 let label = context.dataset.label || '';
    //                 if (label) {
    //                     label += ': ';
    //                 }
    //                 label += '$' + context.parsed.y.toFixed(2);
    //                 return label;
    //             }
    //         }
    //     }
    // }
    // ```
    //
    // EXAMPLE: Click Handler Implementation
    // Add to chart options:
    // ```javascript
    // onClick: (event, elements) => {
    //     if (elements.length > 0) {
    //         const element = elements[0];
    //         const datasetIndex = element.datasetIndex;
    //         const index = element.index;
    //         const value = chart.data.datasets[datasetIndex].data[index];
    //         alert(`You clicked on: ${value}`);
    //     }
    // }
    // ```
    //
    // EXAMPLE: Download Chart as Image
    // ```javascript
    // downloadChart() {
    //     const canvas = document.getElementById('weatherChart');
    //     const url = canvas.toDataURL('image/png');
    //     const link = document.createElement('a');
    //     link.download = 'weather-chart.png';
    //     link.href = url;
    //     link.click();
    // }
    // ```
    //
    // HINTS:
    // - Start with tooltips (easiest) before moving to complex features
    // - Test interactivity on all chart types (line, bar, doughnut, radar)
    // - Consider mobile users - touch events vs mouse events
    // - Read Chart.js docs for complete plugin API
    //
    // REAL-WORLD APPLICATIONS:
    // - Financial dashboards with drill-down capabilities
    // - Analytics platforms with exportable reports
    // - Interactive data stories and presentations
    // - Business intelligence tools with custom tooltips
    //
    // RESOURCES:
    // - Chart.js Tooltip Configuration: https://www.chartjs.org/docs/latest/configuration/tooltip.html
    // - Chart.js Interactions: https://www.chartjs.org/docs/latest/configuration/interactions.html
    // - Chart.js Events: https://www.chartjs.org/docs/latest/general/interactions/events.html
    // - Chart.js Animations: https://www.chartjs.org/docs/latest/configuration/animations.html
    //
    // CHALLENGE: Can you add ALL 5 features? Create buttons in the UI to trigger them!
}

// STUDENT SUMMARY AND NEXT STEPS
/*
=======================================================
🎯 CONGRATULATIONS ON COMPLETING ACTIVITY 7!
=======================================================

WHAT YOU'VE LEARNED:
✅ TODO 1: Created a line chart for time-series data (weather trends)
✅ TODO 2: Transformed API data into chart-compatible format
✅ TODO 3: Implemented multiple chart types (bar, doughnut, radar)
✅ TODO 4: Updated multiple charts simultaneously from one API call
✅ TODO 5: Added interactive features for better user experience

KEY CONCEPTS MASTERED:
📊 Chart.js Initialization - Setting up different chart types
📈 Data Transformation - Converting raw API data for visualization
🎨 Chart Configuration - Customizing colors, labels, legends
🔄 Real-Time Updates - Dynamically updating charts with new data
🖱️ User Interaction - Adding tooltips, clicks, and hover effects

CHART TYPE DECISION GUIDE:
- Line Chart → Trends over time (stock prices, temperature)
- Bar Chart → Comparing categories (sales by product, user counts)
- Doughnut/Pie → Proportions/percentages (market share, demographics)
- Radar Chart → Multi-dimensional comparisons (performance metrics)

NEXT STEPS FOR PRACTICE:
1. Connect to REAL APIs instead of mock data:
   - OpenWeatherMap API for actual weather data
   - Alpha Vantage API for real stock prices
   - Google Analytics API for website metrics

2. Add more interactivity:
   - Date range pickers to filter data
   - Chart type switcher (toggle between line/bar)
   - Data export to CSV/Excel
   - Print-friendly chart layouts

3. Optimize performance:
   - Lazy load charts (only render when visible)
   - Debounce updates for frequently changing data
   - Use Chart.js decimation plugin for large datasets
   - Implement progressive loading for big data

4. Explore advanced Chart.js features:
   - Mixed chart types (line + bar on same chart)
   - Dual y-axes for comparing different scales
   - Time series with zoom/pan capabilities
   - Annotations for highlighting important data points

5. Build a complete dashboard:
   - Combine multiple charts into a cohesive interface
   - Add filters and controls for data exploration
   - Implement responsive design for mobile devices
   - Create shareable dashboard links

DEBUGGING CHECKLIST:
□ Open browser DevTools (F12) and check Console for errors
□ Verify data structure matches what chart expects
□ Check that canvas elements exist in HTML
□ Ensure Chart.js library is loaded before your script
□ Validate data arrays have matching lengths
□ Test with mock data first before connecting real APIs

PORTFOLIO IDEAS:
🎨 Personal Finance Dashboard - Track spending with pie/bar charts
📊 COVID-19 Tracker - Show cases/deaths trends by country
🏃 Fitness Tracker - Visualize workout stats and progress
📚 Book Reading Tracker - Chart books read over time
🌤️ Weather Dashboard - Display forecast with line charts

RESOURCES FOR CONTINUED LEARNING:
- Chart.js Official Docs: https://www.chartjs.org/docs/latest/
- Chart.js Samples: https://www.chartjs.org/docs/latest/samples/
- D3.js (Advanced): https://d3js.org/
- Recharts (React): https://recharts.org/

Remember: Great data visualization makes complex data accessible!
The best charts tell a story and help users make informed decisions.

Happy Charting! 📊✨
*/

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DataVisualizationManager();
});

// Chart.js global configuration
Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = '#333';