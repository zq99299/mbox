/**
 * 生成示例数据的工具函数
 * 该文件用于管理和生成各种类型的 JSON 示例数据
 */

/**
 * 生成示例数据
 * @param {string} type - 示例数据类型
 * @returns {string} 示例 JSON 数据
 */
export const generateSampleData = (type: string): string => {
  switch (type) {
    case 'simple':
      return JSON.stringify({
        BigIntSupported: '995815895020119788889',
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
        longString: 'This is a very long string that demonstrates how JSON tree handles long text content. It should wrap properly and be easy to read.',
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
        }
      }, null, 2);
    
    default:
      return '';
  }
};

/**
 * 生成日志示例数据
 * @param {string} type - 日志示例类型
 * @returns {string} 日志文本
 */
export const generateLogSampleData = (type: string): string => {
  switch (type) {
    case 'log-simple':
      return `2024-01-15 10:30:45.123 INFO  [http-nio-8080-exec-1] c.e.controller.UserController - 请求={"userId":"U10086","action":"login","timestamp":1705288245123,"ip":"192.168.1.100"},用户上下文={"userName":"张三","role":"admin","department":"技术部","permissions":["read","write","delete"]}`;

    case 'log-complex':
      return `2024-01-15 14:22:33.456 ERROR [http-nio-8080-exec-5] c.e.service.OrderService - 订单处理异常
请求={"orderId":"ORD-2024-001536","userId":"U10086","items":[{"productId":"P001","quantity":2,"price":99.9},{"productId":"P002","quantity":1,"price":199.0}],"totalAmount":398.8,"currency":"CNY"}
用户上下文={"userName":"张三","role":"admin","department":"技术部","loginTime":"2024-01-15T08:00:00"}
响应={"code":500,"message":"库存不足","data":{"outOfStockItems":[{"productId":"P002","requested":1,"available":0}],"suggestion":"请减少商品数量后重试"}}
配置={"maxRetry":3,"timeout":5000,"enableCache":true,"cacheExpire":3600}`;

    default:
      return '';
  }
};
