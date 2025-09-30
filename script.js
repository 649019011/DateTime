class NixieClock {
    constructor() {
        this.currentTime = {};
        this.previousTime = {};
        this.weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        this.init();
    }

    init() {
        this.initializeNixieDigits();
        this.updateTime();
        setInterval(() => {
            this.updateTime();
        }, 1000);
    }

    initializeNixieDigits() {
        // 初始化所有时间辉光管数字为非激活状态
        const timeTubes = document.querySelectorAll('.nixie-tube:not(.date-tube)');
        timeTubes.forEach(tube => {
            const digits = tube.querySelectorAll('.nixie-digit');
            digits.forEach(digit => {
                digit.classList.add('inactive');
            });
        });

        // 初始化所有日期辉光管数字为非激活状态
        const dateTubes = document.querySelectorAll('.date-tube');
        dateTubes.forEach(tube => {
            const digits = tube.querySelectorAll('.nixie-digit');
            digits.forEach(digit => {
                digit.classList.add('inactive');
            });
        });
    }

    updateTime() {
        const now = new Date();

        // 获取当前时间
        const timeData = {
            hourTens: Math.floor(now.getHours() / 10),
            hourOnes: now.getHours() % 10,
            minuteTens: Math.floor(now.getMinutes() / 10),
            minuteOnes: now.getMinutes() % 10,
            secondTens: Math.floor(now.getSeconds() / 10),
            secondOnes: now.getSeconds() % 10,

            // 日期数据 - 分解为单个数字
            yearThousands: Math.floor(now.getFullYear() / 1000),
            yearHundreds: Math.floor((now.getFullYear() % 1000) / 100),
            yearTens: Math.floor((now.getFullYear() % 100) / 10),
            yearOnes: now.getFullYear() % 10,

            monthTens: Math.floor((now.getMonth() + 1) / 10),
            monthOnes: (now.getMonth() + 1) % 10,

            dayTens: Math.floor(now.getDate() / 10),
            dayOnes: now.getDate() % 10,

            weekday: this.weekdays[now.getDay()]
        };

        // 检查每个时间单位是否需要更新
        Object.keys(timeData).forEach(key => {
            if (this.currentTime[key] !== timeData[key] && key !== 'weekday') {
                this.previousTime[key] = this.currentTime[key];
                this.currentTime[key] = timeData[key];
                this.setNixieDigit(key, timeData[key]);
            }
        });

        // 更新星期显示
        this.updateWeekday(timeData.weekday);
    }

    setNixieDigit(tubeId, newValue) {
        const tubeElement = this.getTubeElement(tubeId);
        if (!tubeElement) return;

        const digits = tubeElement.querySelectorAll('.nixie-digit');

        // 先关闭所有数字
        digits.forEach(digit => {
            digit.classList.remove('active');
            digit.classList.add('inactive');
        });

        // 激活新数字
        setTimeout(() => {
            const targetDigit = tubeElement.querySelector(`[data-digit="${newValue}"]`);
            if (targetDigit) {
                targetDigit.classList.remove('inactive');
                targetDigit.classList.add('active');
            }
        }, 100);
    }

    getTubeElement(tubeId) {
        const tubeMap = {
            'hourTens': 'hour-tens',
            'hourOnes': 'hour-ones',
            'minuteTens': 'minute-tens',
            'minuteOnes': 'minute-ones',
            'secondTens': 'second-tens',
            'secondOnes': 'second-ones',

            // 日期管映射
            'yearThousands': 'year-thousands',
            'yearHundreds': 'year-hundreds',
            'yearTens': 'year-tens',
            'yearOnes': 'year-ones',
            'monthTens': 'month-tens',
            'monthOnes': 'month-ones',
            'dayTens': 'day-tens',
            'dayOnes': 'day-ones'
        };

        const elementId = tubeMap[tubeId];
        return elementId ? document.getElementById(elementId) : null;
    }

    updateWeekday(weekday) {
        document.getElementById('weekday').textContent = weekday;
    }

    // 辉光管演示效果 - 包含所有管子
    demonstrateNixieEffect() {
        const allTubes = document.querySelectorAll('.nixie-tube, .date-tube');

        allTubes.forEach((tube, tubeIndex) => {
            setTimeout(() => {
                this.cycleThroughDigits(tube);
            }, tubeIndex * 150);
        });
    }

    cycleThroughDigits(tube) {
        const digits = tube.querySelectorAll('.nixie-digit');
        let currentIndex = 0;

        // 先关闭所有数字
        digits.forEach(digit => {
            digit.classList.remove('active');
            digit.classList.add('inactive');
        });

        const cycleInterval = setInterval(() => {
            // 关闭上一个数字
            if (currentIndex > 0) {
                digits[currentIndex - 1].classList.remove('active');
                digits[currentIndex - 1].classList.add('inactive');
            }

            // 激活当前数字
            digits[currentIndex].classList.remove('inactive');
            digits[currentIndex].classList.add('active');

            currentIndex++;

            // 如果到达最后一个数字，停止循环
            if (currentIndex >= digits.length) {
                clearInterval(cycleInterval);

                // 恢复正确的时间显示
                setTimeout(() => {
                    this.restoreCorrectTime(tube);
                }, 500);
            }
        }, 200);
    }

    restoreCorrectTime(tube) {
        const tubeId = tube.id;
        const timeMap = {
            'hour-tens': 'hourTens',
            'hour-ones': 'hourOnes',
            'minute-tens': 'minuteTens',
            'minute-ones': 'minuteOnes',
            'second-tens': 'secondTens',
            'second-ones': 'secondOnes'
        };

        const timeKey = timeMap[tubeId];
        if (timeKey && this.currentTime[timeKey] !== undefined) {
            this.setNixieDigit(timeKey, this.currentTime[timeKey]);
        }
    }

    // 添加辉光管闪烁效果
    addFlickerEffect() {
        const activeDigits = document.querySelectorAll('.nixie-digit.active');
        activeDigits.forEach(digit => {
            if (Math.random() < 0.08) { // 8% 概率闪烁
                digit.style.opacity = '0.7';
                setTimeout(() => {
                    digit.style.opacity = '1';
                }, 50 + Math.random() * 100);
            }
        });
    }
}

// 历史今天事件管理器（保持原有功能）
class HistoryToday {
    constructor() {
        this.historyEvents = [];
        this.currentEventIndex = 0;
        this.loadHistoryEvents();
        this.initDisplay();
    }

    loadHistoryEvents() {
        this.historyDatabase = {
            '01-01': [
                '1949年1月1日：中华人民共和国成立。',
                '2000年1月1日：千年虫问题成为全球关注焦点。',
                '1912年1月1日：中华民国成立。'
            ],
            '01-15': [
                '2001年1月15日：维基百科正式上线。',
                '1929年1月15日：马丁·路德·金诞生。'
            ],
            '02-14': [
                '1929年2月14日：芝加哥情人节大屠杀发生。',
                '1946年2月14日：世界上第一台电子计算机ENIAC在美国宾夕法尼亚大学诞生。'
            ],
            '03-08': [
                '1857年3月8日：国际妇女节的起源。',
                '1917年3月8日：俄国二月革命爆发。'
            ],
            '04-01': [
                '1976年4月1日：苹果公司成立。',
                '1939年4月1日：西班牙内战结束。'
            ],
            '05-01': [
                '1886年5月1日：芝加哥干草市场事件，国际劳动节起源。',
                '1931年5月1日：纽约帝国大厦正式开放。'
            ],
            '06-01': [
                '1925年6月1日：国际儿童节设立。',
                '1980年6月1日：CNN电视台开播。'
            ],
            '07-04': [
                '1776年7月4日：美国独立宣言签署。',
                '1997年7月4日：美国火星探路者号登陆火星。'
            ],
            '08-15': [
                '1945年8月15日：日本宣布无条件投降，二战结束。',
                '1969年8月15日：伍德斯托克音乐节开始。'
            ],
            '09-30': [
                '1949年9月30日：中国人民政治协商会议第一届全体会议闭幕。',
                '1955年9月30日：好莱坞影星詹姆斯·迪恩车祸身亡。',
                '1966年9月30日：博茨瓦纳独立。'
            ],
            '10-01': [
                '1949年10月1日：中华人民共和国成立，毛泽东在天安门宣告新中国诞生。',
                '1971年10月1日：迪士尼世界在佛罗里达州开放。'
            ],
            '11-09': [
                '1989年11月9日：柏林墙倒塌。',
                '1965年11月9日：纽约大停电事件。'
            ],
            '12-25': [
                '1642年12月25日：牛顿诞生。',
                '1991年12月25日：苏联解体。'
            ]
        };

        const today = new Date();
        const monthDay = String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

        this.historyEvents = this.historyDatabase[monthDay] || [
            `${monthDay.replace('-', '月')}日：今天是特别的一天！`,
            '历史上的今天，无数重要事件在此发生。',
            '让我们铭记历史，展望未来。'
        ];
    }

    initDisplay() {
        this.displayCurrentEvent();
        setInterval(() => {
            this.nextEvent();
        }, 10000);
    }

    displayCurrentEvent() {
        const historyContent = document.querySelector('.history-content');
        if (!historyContent) return;

        historyContent.innerHTML = '';

        const eventElement = document.createElement('div');
        eventElement.className = 'history-event';
        eventElement.textContent = this.historyEvents[this.currentEventIndex];

        historyContent.appendChild(eventElement);

        setTimeout(() => {
            eventElement.style.opacity = '1';
            eventElement.style.transform = 'translateY(0)';
        }, 100);
    }

    nextEvent() {
        this.currentEventIndex = (this.currentEventIndex + 1) % this.historyEvents.length;
        this.displayCurrentEvent();
    }

    manualNext() {
        this.nextEvent();
    }
}

// 页面效果管理器
class PageEffects {
    constructor() {
        this.init();
    }

    init() {
        this.addClickEffects();
        this.addSubtleBackground();
    }

    addClickEffects() {
        document.addEventListener('click', (e) => {
            this.createGlowRipple(e.clientX, e.clientY);
        });
    }

    createGlowRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.style.position = 'fixed';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.width = '0px';
        ripple.style.height = '0px';
        ripple.style.background = 'rgba(255, 140, 0, 0.4)';
        ripple.style.borderRadius = '50%';
        ripple.style.pointerEvents = 'none';
        ripple.style.transform = 'translate(-50%, -50%)';
        ripple.style.animation = 'nixieRipple 1s ease-out';
        ripple.style.zIndex = '1000';
        ripple.style.boxShadow = '0 0 20px rgba(255, 140, 0, 0.6)';

        document.body.appendChild(ripple);

        setTimeout(() => {
            document.body.removeChild(ripple);
        }, 1000);
    }

    addSubtleBackground() {
        // 创建微妙的背景闪烁效果
        setInterval(() => {
            const body = document.body;
            const currentOpacity = parseFloat(getComputedStyle(body, '::before').opacity) || 0.3;
            const newOpacity = currentOpacity + (Math.random() - 0.5) * 0.1;

            // 通过CSS变量调整背景发光强度
            document.documentElement.style.setProperty('--bg-glow-intensity', Math.max(0.2, Math.min(0.8, newOpacity)));
        }, 2000);
    }
}

// 添加CSS动画关键帧
const style = document.createElement('style');
style.textContent = `
    :root {
        --bg-glow-intensity: 0.4;
    }

    @keyframes nixieRipple {
        to {
            width: 100px;
            height: 100px;
            opacity: 0;
        }
    }

    body::before {
        opacity: var(--bg-glow-intensity);
    }
`;
document.head.appendChild(style);

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const nixieClock = new NixieClock();
    const pageEffects = new PageEffects();
    const historyToday = new HistoryToday();

    // 添加辉光管闪烁效果
    setInterval(() => {
        nixieClock.addFlickerEffect();
    }, 3000);

    // 添加键盘快捷键
    document.addEventListener('keydown', (e) => {
        // 按G键触发辉光管演示
        if (e.key === 'g' || e.key === 'G') {
            e.preventDefault();
            nixieClock.demonstrateNixieEffect();
        }
        // 按N键手动切换历史事件
        if (e.key === 'n' || e.key === 'N') {
            e.preventDefault();
            historyToday.manualNext();
        }
    });

    // 添加双击全屏功能
    document.addEventListener('dblclick', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('无法进入全屏模式:', err);
            });
        } else {
            document.exitFullscreen();
        }
    });

    // 点击历史事件区域手动切换
    const historyContent = document.querySelector('.history-content');
    if (historyContent) {
        historyContent.addEventListener('click', () => {
            historyToday.manualNext();
        });
    }

    // 初始化时显示当前时间和日期
    setTimeout(() => {
        const now = new Date();

        // 初始化时间显示
        nixieClock.setNixieDigit('hourTens', Math.floor(now.getHours() / 10));
        nixieClock.setNixieDigit('hourOnes', now.getHours() % 10);
        nixieClock.setNixieDigit('minuteTens', Math.floor(now.getMinutes() / 10));
        nixieClock.setNixieDigit('minuteOnes', now.getMinutes() % 10);
        nixieClock.setNixieDigit('secondTens', Math.floor(now.getSeconds() / 10));
        nixieClock.setNixieDigit('secondOnes', now.getSeconds() % 10);

        // 初始化日期显示
        const year = now.getFullYear();
        nixieClock.setNixieDigit('yearThousands', Math.floor(year / 1000));
        nixieClock.setNixieDigit('yearHundreds', Math.floor((year % 1000) / 100));
        nixieClock.setNixieDigit('yearTens', Math.floor((year % 100) / 10));
        nixieClock.setNixieDigit('yearOnes', year % 10);

        const month = now.getMonth() + 1;
        nixieClock.setNixieDigit('monthTens', Math.floor(month / 10));
        nixieClock.setNixieDigit('monthOnes', month % 10);

        const day = now.getDate();
        nixieClock.setNixieDigit('dayTens', Math.floor(day / 10));
        nixieClock.setNixieDigit('dayOnes', day % 10);
    }, 500);
});