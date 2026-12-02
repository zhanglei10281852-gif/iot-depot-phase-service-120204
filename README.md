# 车队充电站的分相保底与短时失联交付

车队停车场的枪端档位、分相回路和夜班电表原始记录。 设备、标识和数值均为本地联调用的合成资料。

## 环境与联调

需要 Node.js 22.23.4 至 24.x 及自带的 npm，仅使用 Node.js 标准库。运行 `npm ci --offline --ignore-scripts --no-audit --no-fund` 准备环境，运行 `npm test` 核对资料的关联、时序和本机设备传输。

`tools/device-link.mjs` 提供一个可独立启动和退出的设备连接。它接受一个本机监听端口作为唯一参数，从标准输入发送 UTF-8 数据，接收到的数据写到标准输出。联调帧每行一个 JSON 对象，设备 ID、时间或代次由各类观测记录带入。同一设备换次连接后可用新的进程送报文。设备连接只面向回环地址。

## 资料

`fixtures/site.json`、`fixtures/shift.json`、`fixtures/regional-shift.json`。

数据里的时间槽以交班时刻为原点，设备帧的 t 是观测相对秒。各支路限额是每相安培，包括下挂回路；电表按整瓦时循环累计，设备重启以 boot 区分，不能把重启当回绕。loads 中 baseA、possibleA 是背景用电的当时值及可用区间上界，capA 是临时支路合同。as-applied 是设备发出的回执记录，expires 来自设备许可。shift.json 独立记录到站业务和观测帧，数组顺序是中心收到的次序。 bay-observed 是独立车位开关的接入观测，不能证明枪端已经替换指令。

regional-shift.json 描述两站、跨站耗电区间和储能并网检测。time 是班次相对秒，localSeq 仅在站点内有效。arrival 是到站设备的实物观察，hold 是预留回报。
