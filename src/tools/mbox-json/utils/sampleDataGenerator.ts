// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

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
      return `2026-05-10 10:30:45.123|INFO|V1|||order-service|prod|GA|prod|10.0.1.15||320|[http-nio-8080-exec-1]|0|trace-a1b2c3d4|||||com.example.controller.OrderController - OrderController.queryOrder request:{"orderId":"ORD-2026-001","userId":"U10086","amount":299.9,"paid":true,"items":["SKU001","SKU002"],"remark":null}, context:{"userName":"张三","role":"admin","department":"技术部","permissions":["read","write","delete"],"lastLogin":null,"vip":true,"balance":1580.5}`;

    case 'log-complex':
      return `2026-05-07 15:46:23.925|INFO|V1|||xxx-pro|pre|GA|tmp-pre|127.0.0.2||516|[ForkJoinPool.commonPool-worker-1]|0|eone-478525|||||cn.mrcode.erp.wms.adapter.infra.rpc.ProductGatewayImpl - xx:9e541357e17b420e86eef27c92525b9c|ProductGatewayImpl.queryChannelIdByGoodsIdAndSkuId request:{"channelCode":101,"goodsIds":["1347353","1350645","1349924","1346294","1352271","lcjhsm01","1349928","lcjhsm","1351740"],"pageNo":1,"pageSize":20,"needDetail":true,"extraParams":{}}, context:{"businessLine":3,"erpOrgCode":"800452","groupOrgCode":"900466","ip":"10.38.82.196","level":"DEFAULT","levelCode":0,"operateOrgType":1,"orgCode":"13649","phoneNo":"188*******8","source":"gateway","specialFlag":2,"terminal":"PC","terminalCode":2,"userName":"超级管理员","userPin":"admin900466","debug":false,"weight":12.5,"tags":[],"metadata":null}, response:{"code":"0","msg":"成功","result":[{"channelCode":101,"channelGoodsId":"800021996","goodsId":"1349928","skuIdList":["1015253584"],"skuResList":[{"goodsId":"1349928","outSkuId":"1349928_1015253584","skuId":"1015253584"}]},{"channelCode":101,"channelGoodsId":"800053340","goodsId":"lcjhsm","skuIdList":["1015253770"],"skuResList":[{"goodsId":"lcjhsm","outSkuId":"lcjhsm_1015253770","skuId":"1015253770"}]},{"goodsId":"1347353","skuIdList":["1012986523"],"skuResList":[{"goodsId":"1347353","outSkuId":"1347353_1012986523","skuId":"1012986523"}]},{"goodsId":"1346294","skuIdList":["1012683727"],"skuResList":[{"goodsId":"1346294","outSkuId":"1346294_1012683727","skuId":"1012683727"}]},{"channelCode":101,"channelGoodsId":"800033113","goodsId":"1352271","skuIdList":["1015308115"],"skuResList":[{"goodsId":"1352271","outSkuId":"1352271_1015308115","skuId":"1015308115"}]},{"channelCode":101,"channelGoodsId":"800031284","goodsId":"1350645","skuIdList":["1015254826","1019319739","1019388503"],"skuResList":[{"goodsId":"1350645","outSkuId":"1350645_1019319739","skuId":"1019319739"},{"goodsId":"1350645","outSkuId":"1350645_1019388503","skuId":"1019388503"},{"goodsId":"1350645","outSkuId":"1350645_1015254826","skuId":"1015254826"}]}],"success":true,"totalCount":6,"elapsed":45}`;

    case 'log-multiline':
      return `2026-05-11 08:15:30.001|INFO|V1|||api-gateway|prod|GA|prod|10.0.1.1||200|[http-nio-8080-exec-1]|0|trace-x1y2z3|||||com.example.gateway.ApiGateway - Request received headers:{"content-type":"application/json","x-request-id":"req-001","x-trace-id":"trace-x1y2z3","authorization":"Bearer eyJhbGciOiJIUzI1NiJ9","accept":"*/*"}, params:{"page":1,"size":20,"sort":"createdAt","order":"desc","filter":{"status":"active","category":"electronics"}}
2026-05-11 08:15:30.050|INFO|V1|||user-service|prod|GA|prod|10.0.1.2||150|[http-nio-8081-exec-3]|0|trace-x1y2z3|||||com.example.service.UserService - User query result:{"userId":"U10086","userName":"张三","email":"zhangsan@example.com","roles":["admin","editor"],"profile":{"avatar":"https://cdn.example.com/avatar/u10086.png","bio":"全栈工程师","joinDate":"2024-03-15","lastLogin":"2026-05-11T08:00:00Z"},"settings":{"theme":"dark","language":"zh-CN","notifications":{"email":true,"sms":false,"push":true}}}
2026-05-11 08:15:30.120|INFO|V1|||order-service|prod|GA|prod|10.0.1.3||320|[http-nio-8082-exec-2]|0|trace-x1y2z3|||||com.example.service.OrderService - Order created event:{"eventId":"evt-20260511-001","eventType":"ORDER_CREATED","timestamp":"2026-05-11T08:15:30.100Z","order":{"orderId":"ORD-2026-0501","userId":"U10086","items":[{"sku":"SKU001","name":"无线耳机","quantity":2,"price":299.9},{"sku":"SKU002","name":"手机壳","quantity":1,"price":49.9}],"totalAmount":649.7,"status":"PENDING_PAYMENT","shippingAddress":{"province":"北京市","city":"北京市","district":"海淀区","detail":"中关村大街1号"}}}`;

    default:
      return '';
  }
};
