import './style.css'

document.addEventListener('DOMContentLoaded', () => {
  const provinceSelect = document.getElementById('province');
  const citySelect = document.getElementById('city');
  const districtSelect = document.getElementById('district');
  const gdpDisplay = document.getElementById('gdp-display');

  let allData = [];
  let currentProvinceData = null;

  // Fetch data using Ajax (fetch API)
  fetch('/provinces.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    })
    .then(data => {
      allData = data;
      populateSelect(provinceSelect, allData);
    })
    .catch(error => {
      console.error('Error fetching data:', error);
      gdpDisplay.innerHTML = `
        <div class="text-center p-6 bg-red-50 rounded-lg border border-red-100">
          <p class="text-red-500 font-medium">无法加载数据</p>
          <p class="text-red-400 text-sm mt-1">请检查网络连接后重试</p>
        </div>
      `;
    });

  // Helper to populate select options
  function populateSelect(selectElement, items) {
    // Keep the first option (placeholder)
    const firstOption = selectElement.firstElementChild;
    selectElement.innerHTML = '';
    selectElement.appendChild(firstOption);
    
    items.forEach(item => {
      const option = document.createElement('option');
      option.value = item.code;
      option.textContent = item.name;
      selectElement.appendChild(option);
    });
    selectElement.disabled = false;
    // Add subtle animation
    selectElement.classList.add('animate-pulse-once');
    setTimeout(() => selectElement.classList.remove('animate-pulse-once'), 500);
  }

  // Reset helper
  function resetSelect(selectElement, defaultText) {
    selectElement.innerHTML = `<option value="">${defaultText}</option>`;
    selectElement.disabled = true;
  }

  const emptyStateHTML = `
    <div class="text-center space-y-4 fade-in">
      <div class="w-16 h-16 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>
      <p class="text-lg font-medium text-gray-500">请选择一个区县查看GDP数据</p>
    </div>
  `;

  // Event Listeners
  provinceSelect.addEventListener('change', (e) => {
    const provinceCode = e.target.value;
    resetSelect(citySelect, '请选择城市');
    resetSelect(districtSelect, '请选择区县');
    gdpDisplay.innerHTML = emptyStateHTML;

    if (provinceCode) {
      gdpDisplay.innerHTML = `
        <div class="flex flex-col items-center justify-center space-y-3">
          <div class="w-8 h-8 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
          <p class="text-gray-400 text-sm">正在加载数据...</p>
        </div>
      `;
      
      fetch(`/data/${provinceCode}.json`)
        .then(response => response.json())
        .then(data => {
          currentProvinceData = data;
          gdpDisplay.innerHTML = emptyStateHTML;
          if (currentProvinceData && currentProvinceData.children) {
            populateSelect(citySelect, currentProvinceData.children);
          }
        })
        .catch(error => {
          console.error('Error fetching province data:', error);
          gdpDisplay.innerHTML = `
            <div class="text-center p-6 bg-red-50 rounded-lg border border-red-100">
              <p class="text-red-500 font-medium">无法加载省份数据</p>
            </div>
          `;
        });
    }
  });

  citySelect.addEventListener('change', (e) => {
    const provinceCode = provinceSelect.value;
    const cityCode = e.target.value;
    resetSelect(districtSelect, '请选择区县');
    gdpDisplay.innerHTML = emptyStateHTML;

    if (provinceCode && cityCode && currentProvinceData) {
      const city = currentProvinceData.children.find(c => c.code === cityCode);
      if (city && city.children) {
        populateSelect(districtSelect, city.children);
      }
    }
  });

  districtSelect.addEventListener('change', (e) => {
    const provinceCode = provinceSelect.value;
    const cityCode = citySelect.value;
    const districtCode = e.target.value;

    if (provinceCode && cityCode && districtCode && currentProvinceData) {
      const city = currentProvinceData.children.find(c => c.code === cityCode);
      const district = city.children.find(d => d.code === districtCode);

      if (district && district.gdp) {
        displayGDP(district.name, district.gdp);
      } else {
        gdpDisplay.innerHTML = `
          <div class="text-center p-8 bg-gray-50 rounded-xl border border-gray-100">
            <p class="text-gray-500 font-medium text-lg">${district.name}</p>
            <p class="text-gray-400 mt-2">暂无GDP数据记录</p>
          </div>
        `;
      }
    } else {
        gdpDisplay.innerHTML = emptyStateHTML;
    }
  });

  function displayGDP(name, gdpData) {
    let html = `
      <div class="w-full animate-fade-in-up">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-2xl font-bold text-gray-800 flex items-center">
            <span class="w-1 h-8 bg-blue-500 rounded-full mr-3"></span>
            ${name} GDP发展状况
          </h2>
          <span class="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">近4年数据</span>
        </div>
        
        <div class="overflow-hidden bg-white rounded-xl shadow-sm border border-gray-200">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-gray-50/50 border-b border-gray-100">
                <th class="py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider">年份</th>
                <th class="py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider text-right">GDP (亿元)</th>
                <th class="py-4 px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider text-right">趋势</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
    `;
    
    // Sort data by year just in case
    const sortedData = [...gdpData].sort((a, b) => a.year - b.year);
    
    sortedData.forEach((item, index) => {
      const prevValue = index > 0 ? sortedData[index - 1].value : null;
      let trendHtml = '<span class="text-gray-400">-</span>';
      
      if (prevValue !== null) {
        const growth = ((item.value - prevValue) / prevValue * 100).toFixed(1);
        const isPositive = growth >= 0;
        trendHtml = `
          <span class="${isPositive ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'} px-2 py-0.5 rounded text-xs font-medium inline-flex items-center">
            ${isPositive ? '↑' : '↓'} ${Math.abs(growth)}%
          </span>
        `;
      }

      html += `
        <tr class="hover:bg-blue-50/30 transition-colors duration-150 group">
          <td class="py-4 px-6 text-gray-900 font-medium font-mono group-hover:text-blue-600 transition-colors">${item.year}</td>
          <td class="py-4 px-6 text-gray-800 font-mono text-right font-semibold">${item.value.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})}</td>
          <td class="py-4 px-6 text-right">${trendHtml}</td>
        </tr>
      `;
    });
    
    html += `
            </tbody>
          </table>
        </div>
        
        <div class="mt-4 flex justify-end">
           <p class="text-xs text-gray-400 flex items-center">
             <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
             数据来源: 地方统计局
           </p>
        </div>
      </div>
    `;
    gdpDisplay.innerHTML = html;
  }
});
