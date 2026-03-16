document.addEventListener('DOMContentLoaded', function() {
  const jsonInput = document.getElementById('json-input');
  const jsonOutput = document.getElementById('json-output');
  const formatBtn = document.getElementById('format-btn');
  const clearBtn = document.getElementById('clear-btn');
  const copyBtn = document.getElementById('copy-btn');
  const loadBtn = document.getElementById('load-btn');
  const fileInput = document.getElementById('file-input');
  const layoutBtn = document.getElementById('layout-btn');
  const layoutContainer = document.getElementById('layout-container');
  const resizeHandle = document.getElementById('resize-handle');
  const sampleBtn = document.getElementById('sample-btn');
  const sampleMenu = document.getElementById('sample-menu');
  const copyOutputBtn = document.getElementById('copy-output-btn');
  const viewToggleBtn = document.getElementById('view-toggle-btn');
  const jsonMetadata = document.getElementById('json-metadata');
  const errorMessage = document.getElementById('error-message');
  const successMessage = document.getElementById('success-message');
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.querySelector('.theme-icon');
  const collapseAllBtn = document.getElementById('collapse-all-btn');
  const expandAllBtn = document.getElementById('expand-all-btn');
  
  // JSON 树形组件实例
  let jsonTreeInstance = null;

  // 从URL参数获取JSON数据（如果有）
  const urlParams = new URLSearchParams(window.location.search);
  const dataParam = urlParams.get('data');
  if (dataParam) {
    try {
      const decodedData = decodeURIComponent(dataParam);
      jsonInput.value = decodedData;
    } catch (e) {
      showError('无法解析URL参数中的JSON数据');
    }
  }

  // 初始化Web Worker
  let jsonWorker;
  try {
    jsonWorker = new Worker('json-worker.js');
    jsonWorker.addEventListener('message', function(e) {
      const { success, result, error, time } = e.data;
      if (success) {
        // 解析结果并使用JSON树形组件显示
          try {
            const parsed = JSON.parse(result);
            if (jsonTreeInstance) {
              jsonTreeInstance.update(parsed);
            } else {
              jsonTreeInstance = new JsonTree(jsonOutput, parsed, {
                defaultExpanded: true // 默认展开所有节点
              });
            }
          } catch (parseError) {
            console.error('解析Worker返回的结果失败:', parseError);
            jsonOutput.innerHTML = syntaxHighlight(result);
          }
        // 更新元数据内容
        if (typeof updateMetadata === 'function') {
          updateMetadata(result);
        }
        hideError();
        console.log(`JSON格式化完成，用时: ${time.toFixed(2)}ms`);
      } else {
        showError('JSON格式错误: ' + error);
      }
    });
  } catch (e) {
    console.warn('Web Worker不可用，将使用主线程处理JSON');
  }

  // 按钮点击动画函数
  function addButtonClickEffect(button) {
    button.classList.add('btn-clicked');
    setTimeout(() => {
      button.classList.remove('btn-clicked');
    }, 150);
  }

  // 格式化按钮点击事件
  formatBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    const input = jsonInput.value.trim();
    if (!input) {
      showError('请输入JSON数据');
      return;
    }

    // 检查输入大小，如果超过1MB，使用Web Worker
    if (input.length > 1024 * 1024 && jsonWorker) {
      // 使用Web Worker处理
      jsonWorker.postMessage({ action: 'format', data: input });
    } else {
      // 使用主线程处理
        try {
          const startTime = performance.now();
          // 解析JSON
          const parsed = JSON.parse(input);
          // 格式化JSON
          const formatted = JSON.stringify(parsed, null, 2);
          const endTime = performance.now();
          // 使用JSON树形组件显示结果
          if (jsonTreeInstance) {
            jsonTreeInstance.update(parsed);
          } else {
            jsonTreeInstance = new JsonTree(jsonOutput, parsed, {
              defaultExpanded: true // 默认展开所有节点
            });
          }
          // 更新元数据内容
          if (typeof updateMetadata === 'function') {
            updateMetadata(formatted);
          }
          hideError();
          showSuccess('JSON格式化成功!');
          console.log(`JSON格式化完成，用时: ${(endTime - startTime).toFixed(2)}ms`);
        } catch (e) {
          showError('JSON格式错误: ' + e.message);
        }
    }
  });

  // 清空按钮点击事件
  clearBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    jsonInput.value = '';
    jsonOutput.innerHTML = '';
    jsonTreeInstance = null;
    hideError();
    hideSuccess();
  });

  // 复制按钮点击事件
  copyBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    const output = jsonOutput.textContent;
    if (!output) {
      showError('没有可复制的内容');
      return;
    }

    navigator.clipboard.writeText(output).then(function() {
      // 显示复制成功提示
      showSuccess('复制成功!');
    }).catch(function() {
      showError('复制失败，请手动复制');
    });
  });

  // 加载文件按钮点击事件
  loadBtn.addEventListener('click', function() {
    addButtonClickEffect(this);
    fileInput.click();
  });

  // 文件选择事件
  fileInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) {
      return;
    }

    // 检查文件类型
    if (!file.name.endsWith('.json')) {
      showError('请选择JSON文件');
      return;
    }

    // 读取文件
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const content = e.target.result;
        jsonInput.value = content;
        showSuccess('文件加载成功!');
      } catch (error) {
        showError('文件读取失败: ' + error.message);
      }
    };

    reader.onerror = function() {
      showError('文件读取失败');
    };

    reader.readAsText(file);
  });

  // 布局切换功能
  function initLayout() {
    // 更新布局
    window.updateLayout = function(layout) {
      if (layout === 'horizontal') {
        layoutContainer.classList.add('horizontal');
        // 更换为垂直布局图标
        const iconElement = layoutBtn.querySelector('.btn-icon');
        if (iconElement) {
          iconElement.innerHTML = '<rect x="3" y="3" width="18" height="7"></rect><rect x="3" y="14" width="18" height="7"></rect>';
        }
      } else {
        layoutContainer.classList.remove('horizontal');
        // 更换为水平布局图标
        const iconElement = layoutBtn.querySelector('.btn-icon');
        if (iconElement) {
          iconElement.innerHTML = '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>';
        }
      }
      
      // 更新调整手柄的可见性
      if (typeof updateResizeHandleVisibility === 'function') {
        updateResizeHandleVisibility();
      }
    }

    // 加载保存的布局设置
    try {
      if (chrome && chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.get('layout', function(result) {
          const currentLayout = result.layout || 'horizontal';
          window.updateLayout(currentLayout);
        });
      } else {
        // 在非插件环境中使用 localStorage
        const currentLayout = localStorage.getItem('layout') || 'horizontal';
        window.updateLayout(currentLayout);
      }
    } catch (error) {
      // 处理错误，默认使用水平布局
      window.updateLayout('horizontal');
    }

    // 绑定布局切换事件
    layoutBtn.addEventListener('click', function() {
      addButtonClickEffect(this);
      
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.get('layout', function(result) {
            const currentLayout = result.layout || 'horizontal';
            const newLayout = currentLayout === 'horizontal' ? 'vertical' : 'horizontal';
            
            // 保存新布局
            chrome.storage.sync.set({ 'layout': newLayout }, function() {
              window.updateLayout(newLayout);
            });
          });
        } else {
          // 在非插件环境中使用 localStorage
          const currentLayout = localStorage.getItem('layout') || 'horizontal';
          const newLayout = currentLayout === 'horizontal' ? 'vertical' : 'horizontal';
          localStorage.setItem('layout', newLayout);
          window.updateLayout(newLayout);
        }
      } catch (error) {
        // 处理错误，直接切换布局
        const currentLayout = layoutContainer.classList.contains('horizontal') ? 'horizontal' : 'vertical';
        const newLayout = currentLayout === 'horizontal' ? 'vertical' : 'horizontal';
        window.updateLayout(newLayout);
      }
    });
  }

  // 初始化布局
  initLayout();

  // 示例数据功能
  function initSampleData() {
    // 显示/隐藏示例数据菜单
    sampleBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      addButtonClickEffect(this);
      sampleMenu.style.display = sampleMenu.style.display === 'block' ? 'none' : 'block';
    });

    // 点击其他地方关闭菜单
    document.addEventListener('click', function(e) {
      if (!sampleBtn.contains(e.target) && !sampleMenu.contains(e.target)) {
        sampleMenu.style.display = 'none';
      }
    });

    // 菜单选项点击事件
    const sampleItems = document.querySelectorAll('.sample-menu-item');
    sampleItems.forEach(item => {
      item.addEventListener('click', function() {
        const type = this.getAttribute('data-type');
        const sampleData = generateSampleData(type);
        jsonInput.value = sampleData;
        sampleMenu.style.display = 'none';
        showSuccess('示例数据已加载!');
      });
    });

    // 生成示例数据
    function generateSampleData(type) {
      switch (type) {
        case 'simple':
          return JSON.stringify({
            BigIntSupported: 995815895020119788889,
            date: '20180322',
            url: 'https://www.baidu.com?wd=fehelper',
            img: 'http://gips0.baidu.com/it/u=1490237218,4115737545&fm=3028&app=3028&f=JPEG&fmt=auto?w=1280&h=720',
            message: 'Success !',
            status: 200,
            city: '北京',
            count: 632,
            isActive: true,
            isAdmin: false,
            nullable: null,
            negativeNumber: -123,
            decimalNumber: 3.14159,
            emptyArray: [],
            emptyObject: {},
            hobbies: ['reading', 'gaming', 'hiking'],
            specialChars: 'Hello\nWorld\t!@#$%^&*()',
            longString: 'This is a very long string that demonstrates how the JSON tree handles long text content. It should wrap properly and be easy to read.',
            address: {
              street: '123 Main St',
              city: 'New York',
              country: 'USA',
              coordinates: {
                latitude: 40.7128,
                longitude: -74.0060
              }
            }
          }, null, 2);
        
        case 'nested':
          return JSON.stringify({
            company: 'Tech Corp',
            established: 2010,
            isPublic: true,
            annualRevenue: 1500000000,
            negativeRevenue: -1000000,
            decimalRevenue: 1500000000.50,
            employees: [
              {
                id: 1,
                name: 'Alice Smith',
                position: 'Software Engineer',
                department: 'Engineering',
                salary: 120000,
                hourlyRate: 58.67,
                isFullTime: true,
                isRemote: false,
                contact: {
                  email: 'alice@techcorp.com',
                  phone: '555-1234',
                  address: {
                    street: '456 Oak Ave',
                    city: 'San Francisco',
                    country: 'USA',
                    zipCode: '94107',
                    coordinates: {
                      latitude: 37.7749,
                      longitude: -122.4194
                    }
                  }
                },
                skills: ['JavaScript', 'React', 'Node.js'],
                certifications: null,
                emptyCertifications: [],
                projects: [
                  {
                    name: 'Website Redesign',
                    status: 'completed',
                    budget: 50000,
                    timeline: {
                      start: '2023-01-01',
                      end: '2023-03-15'
                    },
                    metadata: {}
                  },
                  {
                    name: 'Mobile App Development',
                    status: 'in-progress',
                    budget: 100000,
                    timeline: {
                      start: '2023-04-01',
                      end: '2023-09-30'
                    }
                  }
                ]
              },
              {
                id: 2,
                name: 'Bob Johnson',
                position: 'Product Manager',
                department: 'Product',
                salary: 110000,
                hourlyRate: 52.88,
                isFullTime: true,
                isRemote: true,
                contact: {
                  email: 'bob@techcorp.com',
                  phone: '555-5678',
                  address: {
                    street: '789 Pine St',
                    city: 'New York',
                    country: 'USA',
                    zipCode: '10001',
                    coordinates: {
                      latitude: 40.7128,
                      longitude: -74.0060
                    }
                  }
                },
                skills: ['Product Management', 'Agile', 'User Research'],
                certifications: ['PMP', 'CSPO'],
                projects: [
                  {
                    name: 'Website Redesign',
                    status: 'completed',
                    budget: 50000,
                    timeline: {
                      start: '2023-01-01',
                      end: '2023-03-15'
                    }
                  }
                ]
              }
            ],
            departments: ['Engineering', 'Marketing', 'Finance', 'HR'],
            emptyDepartments: [],
            headquarters: {
              location: 'San Francisco',
              building: 'Tech Tower',
              floors: 20,
              capacity: 1500,
              isHeadquarters: true,
              address: {
                street: '100 Market St',
                city: 'San Francisco',
                country: 'USA',
                zipCode: '94105',
                coordinates: {
                  latitude: 37.7937,
                  longitude: -122.3952
                }
              }
            },
            offices: [
              {
                location: 'New York',
                employees: 50,
                isActive: true
              },
              {
                location: 'London',
                employees: 30,
                isActive: true
              },
              {
                location: 'Tokyo',
                employees: 25,
                isActive: false
              }
            ],
            technologies: {
              frontend: ['React', 'TypeScript', 'Vue'],
              backend: ['Node.js', 'Python', 'Java'],
              database: ['MongoDB', 'PostgreSQL', 'Redis'],
              cloud: ['AWS', 'Azure', 'GCP'],
              devOps: []
            },
            companyStats: {
              totalEmployees: 205,
              revenueGrowth: 0.15,
              profitMargin: 0.25,
              isGrowing: true,
              futurePlans: null
            },
            companyLinks: {
              website: 'https://techcorp.com',
              careers: 'https://techcorp.com/careers',
              blog: 'https://techcorp.com/blog',
              github: 'https://github.com/techcorp',
              linkedin: 'https://linkedin.com/company/techcorp',
              twitter: 'https://twitter.com/techcorp'
            },
            contactInfo: {
              email: 'info@techcorp.com',
              phone: '+1 (555) 123-4567',
              supportEmail: 'support@techcorp.com'
            }
          }, null, 2);
        
        case 'large':
          // 生成大于 1M 的 JSON
          const largeData = {
            items: []
          };
          // 大约生成 1.5M 的数据
          for (let i = 0; i < 10000; i++) {
            largeData.items.push({
              id: i,
              name: `Item ${i}`,
              description: `This is a description for item ${i}. It contains some sample text to increase the size of the JSON data.`,
              price: Math.random() * 1000,
              discountPrice: Math.random() * 500,
              quantity: Math.floor(Math.random() * 100),
              category: `Category ${i % 10}`,
              tags: [`tag${i % 5}`, `tag${(i + 1) % 5}`, `tag${(i + 2) % 5}`],
              sku: `SKU${i.toString().padStart(8, '0')}`,
              brand: `Brand ${i % 8}`,
              url: `https://example.com/item/${i}`,
              imageUrl: `https://example.com/images/item${i}.jpg`,
              isInStock: Math.random() > 0.3,
              isFeatured: Math.random() > 0.7,
              rating: (Math.random() * 5).toFixed(1),
              reviewCount: Math.floor(Math.random() * 1000),
              seller: {
                id: i % 100,
                name: `Seller ${i % 100}`,
                email: `seller${i % 100}@example.com`,
                rating: (Math.random() * 5).toFixed(1)
              },
              createdAt: new Date(Date.now() - i * 86400000).toISOString(),
              updatedAt: new Date(Date.now() - i * 43200000).toISOString()
            });
          }
          return JSON.stringify(largeData, null, 2);
        
        case 'extra-large':
          // 生成大于 10M 的 JSON
          const extraLargeData = {
            items: []
          };
          // 大约生成 10M 的数据
          for (let i = 0; i < 70000; i++) {
            extraLargeData.items.push({
              id: i,
              name: `Item ${i}`,
              description: `This is a description for item ${i}. It contains some sample text to increase the size of the JSON data. This is additional text to make each item larger.`,
              price: Math.random() * 1000,
              discountPrice: Math.random() * 500,
              quantity: Math.floor(Math.random() * 100),
              category: `Category ${i % 10}`,
              tags: [`tag${i % 5}`, `tag${(i + 1) % 5}`, `tag${(i + 2) % 5}`, `tag${(i + 3) % 5}`],
              sku: `SKU${i.toString().padStart(8, '0')}`,
              brand: `Brand ${i % 8}`,
              url: `https://example.com/item/${i}`,
              imageUrl: `https://example.com/images/item${i}.jpg`,
              isInStock: Math.random() > 0.3,
              isFeatured: Math.random() > 0.7,
              rating: (Math.random() * 5).toFixed(1),
              reviewCount: Math.floor(Math.random() * 1000),
              seller: {
                id: i % 100,
                name: `Seller ${i % 100}`,
                email: `seller${i % 100}@example.com`,
                rating: (Math.random() * 5).toFixed(1),
                website: `https://example.com/seller/${i % 100}`
              },
              shipping: {
                freeShipping: Math.random() > 0.5,
                estimatedDays: Math.floor(Math.random() * 7) + 1,
                cost: Math.random() * 20
              },
              createdAt: new Date(Date.now() - i * 86400000).toISOString(),
              updatedAt: new Date(Date.now() - i * 43200000).toISOString(),
              metadata: {
                source: `Source ${i % 3}`,
                priority: i % 5,
                status: ['active', 'inactive', 'pending'][i % 3],
                lastModifiedBy: `user${i % 100}`,
                lastModifiedAt: new Date(Date.now() - i * 3600000).toISOString()
              }
            });
          }
          return JSON.stringify(extraLargeData, null, 2);
        
        default:
          return JSON.stringify({ message: 'No sample data selected' });
      }
    }
  }

  // 初始化示例数据功能
  initSampleData();

  // 分屏调整功能
  function initResizeHandle() {
    let isResizing = false;
    let startX;
    let startWidth;
    let inputSection = document.querySelector('.input-section');
    let outputSection = document.querySelector('.output-section');

    // 加载保存的宽度设置
    try {
      if (chrome && chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.get('inputWidth', function(result) {
          if (result.inputWidth) {
            inputSection.style.flex = `0 0 ${result.inputWidth}%`;
            outputSection.style.flex = `1`;
          }
        });
      } else if (localStorage) {
        const savedWidth = localStorage.getItem('inputWidth');
        if (savedWidth) {
          inputSection.style.flex = `0 0 ${savedWidth}%`;
          outputSection.style.flex = `1`;
        }
      }
    } catch (error) {
      console.error('Failed to load saved width:', error);
    }

    // 鼠标按下事件
    resizeHandle.addEventListener('mousedown', function(e) {
      isResizing = true;
      startX = e.clientX;
      startWidth = inputSection.getBoundingClientRect().width;
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    });

    // 鼠标移动事件
    document.addEventListener('mousemove', function(e) {
      if (!isResizing) return;

      const containerWidth = layoutContainer.getBoundingClientRect().width;
      const handleWidth = resizeHandle.getBoundingClientRect().width + 16; // 包括边距
      const deltaX = e.clientX - startX;
      const newWidth = startWidth + deltaX;
      const newWidthPercent = (newWidth / containerWidth) * 100;

      // 限制最小宽度为 20%
      if (newWidthPercent > 20 && newWidthPercent < 80) {
        inputSection.style.flex = `0 0 ${newWidthPercent}%`;
        outputSection.style.flex = `1`;
      }
    });

    // 鼠标释放事件
    document.addEventListener('mouseup', function() {
      if (isResizing) {
        isResizing = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';

        // 保存宽度设置
        const containerWidth = layoutContainer.getBoundingClientRect().width;
        const inputWidth = inputSection.getBoundingClientRect().width;
        const inputWidthPercent = (inputWidth / containerWidth) * 100;

        try {
          if (chrome && chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.set({ 'inputWidth': inputWidthPercent });
          } else if (localStorage) {
            localStorage.setItem('inputWidth', inputWidthPercent);
          }
        } catch (error) {
          console.error('Failed to save width:', error);
        }
      }
    });

    // 布局切换时的处理
    window.updateResizeHandleVisibility = function() {
      if (layoutContainer.classList.contains('horizontal')) {
        resizeHandle.style.display = 'block';
      } else {
        resizeHandle.style.display = 'none';
      }
    };

    // 初始调用
    updateResizeHandleVisibility();

    // 直接监听布局容器的类变化
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.attributeName === 'class') {
          updateResizeHandleVisibility();
        }
      });
    });

    observer.observe(layoutContainer, { attributes: true });
  }

  // 初始化分屏调整功能
  initResizeHandle();

  // 初始化输出区域功能
  function initOutputSection() {
    let currentView = 'visual'; // visual 或 metadata
    
    // 加载保存的视图设置
    try {
      if (chrome && chrome.storage && chrome.storage.sync) {
        chrome.storage.sync.get('viewMode', function(result) {
          if (result.viewMode) {
            currentView = result.viewMode;
            updateView(currentView);
          }
        });
      } else if (localStorage) {
        const savedView = localStorage.getItem('viewMode');
        if (savedView) {
          currentView = savedView;
          updateView(currentView);
        }
      }
    } catch (error) {
      console.error('Failed to load saved view mode:', error);
    }

    // 复制按钮点击事件
    copyOutputBtn.addEventListener('click', function() {
      addButtonClickEffect(this);
      let output;
      if (currentView === 'visual') {
        output = jsonOutput.textContent;
      } else {
        output = jsonMetadata.textContent;
      }
      
      if (!output) {
        showError('没有可复制的内容');
        return;
      }

      navigator.clipboard.writeText(output).then(function() {
        showSuccess('复制成功!');
      }).catch(function() {
        showError('复制失败，请手动复制');
      });
    });

    // 视图切换按钮点击事件
    viewToggleBtn.addEventListener('click', function() {
      addButtonClickEffect(this);
      currentView = currentView === 'visual' ? 'metadata' : 'visual';
      
      // 保存视图设置
      try {
        if (chrome && chrome.storage && chrome.storage.sync) {
          chrome.storage.sync.set({ 'viewMode': currentView });
        } else if (localStorage) {
          localStorage.setItem('viewMode', currentView);
        }
      } catch (error) {
        console.error('Failed to save view mode:', error);
      }
      
      updateView(currentView);
    });

    // 更新视图
    function updateView(view) {
      if (view === 'visual') {
        jsonOutput.style.display = 'block';
        jsonMetadata.style.display = 'none';
        // 更换为元数据视图图标
        const iconElement = viewToggleBtn.querySelector('.btn-icon');
        if (iconElement) {
          iconElement.innerHTML = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline>';
        }
        // 更新按钮文字
        updateButtonText(viewToggleBtn, '元数据');
      } else {
        jsonOutput.style.display = 'none';
        jsonMetadata.style.display = 'block';
        // 更换为可视化视图图标
        const iconElement = viewToggleBtn.querySelector('.btn-icon');
        if (iconElement) {
          iconElement.innerHTML = '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>';
        }
        // 更新按钮文字
        updateButtonText(viewToggleBtn, '可视化');
      }
    }

    // 更新按钮文字的辅助函数
    function updateButtonText(button, text) {
      // 找到按钮中的所有文本节点
      const childNodes = button.childNodes;
      for (let i = 0; i < childNodes.length; i++) {
        if (childNodes[i].nodeType === Node.TEXT_NODE) {
          // 更新文本节点的内容
          childNodes[i].textContent = ' ' + text;
          return;
        }
      }
      // 如果没有文本节点，创建一个
      const textNode = document.createTextNode(' ' + text);
      button.appendChild(textNode);
    }

    // 更新元数据内容
    window.updateMetadata = function(content) {
      jsonMetadata.textContent = content;
    };
  }

  // 初始化输出区域功能
  initOutputSection();

  // 语法高亮函数
  function syntaxHighlight(json) {
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/"(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, function (match) {
      let cls = 'number';
      if (/^"/.test(match)) {
        if (/:$/.test(match)) {
          cls = 'key';
        } else {
          cls = 'string';
        }
      } else if (/true|false/.test(match)) {
        cls = 'boolean';
      } else if (/null/.test(match)) {
        cls = 'null';
      }
      return '<span class="' + cls + '">' + match + '</span>';
    });
  }

  // 显示错误信息
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    errorMessage.classList.remove('animate__animated', 'animate__fadeIn');
    void errorMessage.offsetWidth; // 触发重排
    errorMessage.classList.add('animate__animated', 'animate__fadeIn');
    successMessage.style.display = 'none';
  }

  // 隐藏错误信息
  function hideError() {
    errorMessage.classList.remove('animate__animated', 'animate__fadeIn');
    errorMessage.style.display = 'none';
  }

  // 显示成功信息
  function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    successMessage.classList.remove('animate__animated', 'animate__fadeIn');
    void successMessage.offsetWidth; // 触发重排
    successMessage.classList.add('animate__animated', 'animate__fadeIn');
    errorMessage.style.display = 'none';
    
    // 3秒后自动隐藏成功信息
    setTimeout(function() {
      successMessage.classList.remove('animate__animated', 'animate__fadeIn');
      successMessage.style.display = 'none';
    }, 3000);
  }

  // 隐藏成功信息
  function hideSuccess() {
    successMessage.classList.remove('animate__animated', 'animate__fadeIn');
    successMessage.style.display = 'none';
  }

  // 主题切换功能
  function initTheme() {
    // 加载保存的主题设置
    chrome.storage.sync.get('theme', function(result) {
      const currentTheme = result.theme || 'light';
      updateTheme(currentTheme);
    });

    // 绑定主题切换事件
    themeToggle.addEventListener('click', function() {
      chrome.storage.sync.get('theme', function(result) {
        const currentTheme = result.theme || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        // 保存新主题
        chrome.storage.sync.set({ 'theme': newTheme }, function() {
          updateTheme(newTheme);
        });
      });
    });

    // 监听来自 popup 的主题更新消息
    chrome.runtime.onMessage.addListener(function(message) {
      if (message.action === 'updateTheme') {
        updateTheme(message.theme);
      }
    });

    // 更新主题
    function updateTheme(theme) {
      if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        // 更换为太阳图标
        themeIcon.innerHTML = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
      } else {
        document.body.classList.remove('dark-theme');
        // 更换为月亮图标
        themeIcon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      }
    }
  }

  // 绑定一键折叠/展开按钮点击事件
  if (collapseAllBtn) {
    collapseAllBtn.addEventListener('click', function() {
      addButtonClickEffect(this);
      if (jsonTreeInstance) {
        jsonTreeInstance.collapseAll();
      }
    });
  }
  
  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', function() {
      addButtonClickEffect(this);
      if (jsonTreeInstance) {
        jsonTreeInstance.expandAll();
      }
    });
  }

  // 初始化主题
  initTheme();
});