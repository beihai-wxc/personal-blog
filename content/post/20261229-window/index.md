---
title: 控制台(window句柄)
description: ​ 贪吃蛇的蛇打印, 俄罗斯方块的下落方块打印. 界面边框打印, 局部清空等等
slug: 20261229-window
date: 2026-12-29 09:43:44
draft: false
categories:
  - 学习笔记
tags: []
featured: false
---
> windows句柄相关内容不需要深入学习, 会使用即可

## 如何在控制台中移动光标

### 	使用场景:

​        贪吃蛇的蛇打印, 俄罗斯方块的下落方块打印.  界面边框打印, 局部清空等等

### 涉及函数:

#### BOOL  SetConsoleCursorPosition(句柄, 坐标);

​        句柄通过getStdHandle来获取即可, 所以我们只要知道坐标怎么传入就好

​        坐标是结构体类型COORD  包含x和y属性  分别对应控制台的x坐标和y坐标

​        该函数可以将光标移动到指定坐标位置

​        

​        头文件: #include<windows.h>   // (是的没错 mac系统没法使用)

### 使用案例

```c++
// 传入坐标, 将光标移动到指定坐标
void gotoXY(int x, int y)   //x,y从1开始计数
{
    COORD c;    // X,Y从0开始计数，规定这样
    c.X = x - 1;  //X 轴：从左往右（列）  
    c.Y = y - 1;  //Y 轴：从上往下（行）
    SetConsoleCursorPosition(GetStdHandle(STD_OUTPUT_HANDLE), c);
}

//使用案例
//清理指定矩形区域 矩形左上角坐标(x,y)  矩形宽w高h
void clear(int x, int y, int w, int h)
{
    for (int i = 0; i < h; i++) {
        gotoXY(x, y + i);
        for (int j = 0;j < w;j++) putchar(' ');
    }
}

//打印边框
void printBox(int x, int y, int w, int h)
{
    //左竖线
    for (int i = 0; i < h; i++) {
        gotoXY(x, y + i);
        putchar('#');
    }
    //右竖线
    for (int i = 0; i < h; i++) {
        gotoXY(x + w - 1, y + i);
        putchar('#');
    }
    //上横线
    gotoXY(x, y);
    for (int i = 0; i < w; i++) {
        putchar('#');
    }
    //下横线
    gotoXY(x, y+h-1);
    for (int i = 0; i < w; i++) {
        putchar('#');
    }

    //光标挪到其它位置  避免后面的输出覆盖这里的打印
    gotoXY(x + w, y + h+1);
    
}
```

## 如何设置控制台的字体颜色

### 使用场景:

​        大富翁的不同玩家颜色标识, 贪吃蛇的食物闪烁, 菜单选中效果等等

### 涉及函数:

#### BOOL SetConsoleTextAttribute(句柄, 颜色);

​        同上, 句柄是什么意思不用管 通过GetStdHandle获取即可.

​        颜色是用十六进制数表示, 如: 0x12

​        不同数字表示不同颜色

​                0: 黑        

​                1: 蓝

​                2: 绿

​                3: 蓝绿

​                4: 红

​                5: 紫

​                6: 黄

​                7: 白

​        另外 +8表示高亮, 然后低位表示字体颜色, 高位表示背景颜色

​        例如: 0x2c的含义是

​                低位c表示4+8(十六进制)  也就是字体红色并且高亮

​                高位2表示背景绿色

​        头文件: #include<windows.h>   // (是的没错 mac系统没法使用)

### 使用案例

```C++
void setPrintColor(int color) {
    SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), color);
}

int main(){
    int userChoose = 0;
    while (1) {
        // ----------------- 打印界面 -----------------
        gotoXY(60, 3);
        printf("大     富     翁");

        if (userChoose == 0) setPrintColor(0x6f);
        gotoXY(64, 6);
        printf("开始游戏");
        if (userChoose == 0) setPrintColor(0x0f);

        if (userChoose == 1) setPrintColor(0x6f);
        gotoXY(65, 9);
        printf("排行榜");
        if (userChoose == 1) setPrintColor(0x0f);

        if (userChoose == 2) setPrintColor(0x6f);
        gotoXY(64, 12);
        printf("游戏设置");
        if (userChoose == 2) setPrintColor(0x0f);

        if (userChoose == 3) setPrintColor(0x6f);
        gotoXY(64, 15);
        printf("退出游戏");
        if (userChoose == 3) setPrintColor(0x0f);

        // ---------------- 接收用户输入 --------------
        char input = _getch();
        // -------------判断是方向上下还是回车------------
        switch (input) {
        case 'w':
            userChoose -= 1;
            if (userChoose == -1) userChoose = 3;
            break;
        case 's':
            userChoose = (userChoose + 1) % 4;
            break;
        case '\r':
            clear(3, 2, 80, 20);
            switch (userChoose) {
            case 0:
                //choosePlayer(); 调用游戏界面函数
                break;
            case 1:
                // 调用排行榜界面函数
                break;
            case 2:
                // 调用设置界面函数
                break;
            case 3:
                exit(0);
                break;
            }
            clear(3, 2, 36, 20);
            break;
        }
    }
    return 0;
}
```





# EasyX

> easyx的学习 在网上有较全的学习教程 可以自行寻找相关学习资料
>
> 这里主要讲一讲easyx使用中的常见问题

## outtextxy函数报错(涉及字符串内容时, 参数报错)

### 原因:

  	easyx使用的字符类型是wchar_t, 而不是我们平时用的char类型

​	  所以 在使用outtextxy函数 或者其它需要宽字符/宽字符串的函数时, 需要做一些调整

### 解决思路:

#### 选项1: 

项目配置: 设置字符集为"使用多字节字符集"

![img](https://wcnpo7i88r6i.feishu.cn/space/api/box/stream/download/asynccode/?code=OGFkNjM4OGE0M2I1YzI4MDczY2Y0NWUwYTU4MjMwMDdfdDdtTEpxNnlvaXNOVmc0S0FzeEtNSzJkOHRtSTdDYXVfVG9rZW46Q2o3TmI4a2Zrb0tYOEJ4b3BMeGM0WHdRbkdmXzE3NTg3Njk4NTA6MTc1ODc3MzQ1MF9WNA)

![img](https://wcnpo7i88r6i.feishu.cn/space/api/box/stream/download/asynccode/?code=ZGRiNzBkZDgzMDRmNDJiM2JlN2Q0M2JmMDE5ZDUxODNfT2pPU2dzYThXeDlGSUJpUnZISmJKa0tjbmlzb3g3dHRfVG9rZW46S0VFRWJDajJWb095Qkd4eHE3VGNJQmNYbkJlXzE3NTg3Njk4NTA6MTc1ODc3MzQ1MF9WNA)

#### 选项2:

使用wchar_t类型而不是char类型

使用方式参考3.1章节: 音乐播放使用案例3.1.2

## getch无法接收输入(在控制台才能接收输入)

### 原因:

​         在win11的控制台更新前, getch是可以在[焦点在easyx窗口时]接收输入的

​         但win11在某次更新之后 控制台变化很大, 导致函数都有影响

### 解决思路:

#### 选项1(推荐):

​                        改为用easyx提供的消息接收方式: peekmessage和getmessage`既然学了easyx 就应该用easyx的方式来接收输入`

#### 参考案例:

```C++
while (true)
{
    // 获取按键消息
    peekmessage(&m,EX_KEY);

    switch (m.message)
    {
        case WM_KEYDOWN:
            if (m.vkcode == 'A' || m.vkcode == 'a')
                return 0;
    }
}
```

#### 选项2: 

​      想办法启动旧版控制台 可以在eaysx窗口上接收getch输入

​      这里有两种方式

​          1. 每次启动vs时 选择管理员身份启动 这样默认就是旧版控制台

​          2. win11设置中 选择系统设置->开发者选项->终端 选项改为`windows控制台主机`

#### 参考案例(第一种方式举例):

​                        按win+s 输入2022 右键点击vs2022 选择以管理员身份启动

![img](https://wcnpo7i88r6i.feishu.cn/space/api/box/stream/download/asynccode/?code=MGJkNGFlMzA4MjAyMTdmMzM5ODdjZmNmMzRmZGIyYjVfMlpRSWpyeFh5MjdNT1V5b2hDanV2T3M0UkIwZ01PWG9fVG9rZW46RWMzamJkOGhPb1pGeDF4QWJmbmN3NU5JblhiXzE3NTg3Njk4NTA6MTc1ODc3MzQ1MF9WNA)

​                        运行程序便是旧版控制台

![img](https://wcnpo7i88r6i.feishu.cn/space/api/box/stream/download/asynccode/?code=ZGMzOWNkNDMyNGUzODhkYzcxN2FhY2M3NjAyZWRhZWNfc0VPdlpCdmZHa09Bb1N4RWxEQWNCZFZTRjl4dnFPV0VfVG9rZW46REh6TmJzZkx5b25NZXh4UXJDNGNwb3dkbnVmXzE3NTg3Njk4NTA6MTc1ODc3MzQ1MF9WNA)

​                

​                        对比新版样式:

![img](https://wcnpo7i88r6i.feishu.cn/space/api/box/stream/download/asynccode/?code=NTJlNDNiNTY1MDA5NTI5ZWVmZmJlZTMyNGZiN2IxOGNfNTRzNk1ha1lzb1hZN2xwbXpMQm5scVRzMFFENDdZdUFfVG9rZW46RjFLcGJoVmFzbzJTd1p4SDFKUGNIaTBabkdiXzE3NTg3Njk4NTA6MTc1ODc3MzQ1MF9WNA)

## 每次切换界面时, 界面会重置坐标

### 原因:

​                initgraph是初始化图形窗口 每调用一次 都会建立一个新的窗口

### 解决思路:

​                只在程序最开始时调用一次initgraph 之后需要切换界面时 直接覆盖绘制整个界面`比如使用cleardevice函数`

​                

> srand的情况类似: 有的同学在使用rand函数时 会发现在循环中每次生成的随机数都是同一个 这是因为在循环中同时重置了随机数种子(调用了srand)
>
> 所以如果要生成随机数 只需要在程序最开始时调用一次srand即可

## 其它

### 如何播放音乐

### 使用场景:

​                游戏的音效, 背景音乐. 音乐播放器.

### 涉及函数:

mciSendString(MCI指令, 0, NULL, NULL);

### 常用指令:

​                "open 文件路径 alias 别名 type mpegvideo"  

​                    打开设备 指定别名 并视作mpegvideo格式(不指定格式无法循环播放和设置音量)

​                "play 文件路径或别名" 

​                        播放音乐

​                "play 别名 repeat"

​                        循环播放音乐

​                "play 别名 from 0"

​                        从头播放音乐

​                "setaudio 别名 volume to 数字"

​                        设置音量大小(0~1000)

​                "pause 别名|文件路径"

​                        暂停音乐

​                "stop 别名|文件路径"

​                        对于别名 等同于pause  对于文件路径是停止(下次play时会从头播放)

​                "close 别名"

​                        关闭设备, 关闭后别名将不存在

​        头文件:                 

​                \#include<windows.h>        

​                \#include<Mmsystem.h>

​                (注意 windows.h要在mmsystem.h的上面)        

​        并且另外要导入winmm库: 

​                \#pragma comment(lib,"winmm.lib")

### 注意事项

1. 如果是直接传递字符串参数, 参数前面要加L  
   1. 或者也可以修改项目配置: 设置字符集为"使用多字节字符集"

![img](https://wcnpo7i88r6i.feishu.cn/space/api/box/stream/download/asynccode/?code=ZWQwODc2ZTU3NTBmY2RkZmIzNzViNDkxNzQyMDI4NTRfWjFoOHhkT0ZBUGVwVGNpMmRzQmNSSVd2VUtFcHppS3pfVG9rZW46TDNFWGJuT0w3b0Jlbml4akJpN2NUeU5QbjVjXzE3NTg3Njk4NTA6MTc1ODc3MzQ1MF9WNA)

![img](https://wcnpo7i88r6i.feishu.cn/space/api/box/stream/download/asynccode/?code=ZWFlMTU0ODlmYTA4ZDBhZWUwNjQ1NDdmYzE2ZWM2ZTFfVFQ2d3A5a1RXdG5ORENiTWJMeXNoZUJZR0t0QjJ0bGJfVG9rZW46TFNKUmJrQ2VnbzVLWTB4VTJuNGNMV0tNbjlkXzE3NTg3Njk4NTA6MTc1ODc3MzQ1MF9WNA)

1. 路径尽量避免中文, 特殊符号, 空格. 比如"./资源文件/一路向北.wav"
   1. 如果改了之后还是不行 可能是路径写错了 可以先试试绝对路径是否能播放
   2. 在实际开发中 尽量使用相对路径 否则代码发到他人电脑上大概率会找不到音乐文件
2. 程序结束后会停止播放 可以加一个Sleep(10000)或者getchar()来卡住程序避免结束
3. 有的音乐格式不支持 需要通过工具转换音乐格式(直接修改文件名是无效的)
   1. 在线转换工具: https://online-audio-converter.com/
   2. 或者也可以下载安装"格式工厂"转换文件格式
   3. 部分mp3文件自带封面 这种情况无法解析 建议转为wav格式后使用

### 使用案例:

#### 基本使用:

```C++
#include<conio.h>
#include<windows.h>
#include<Mmsystem.h>
#pragma comment(lib,"winmm.lib")

int main() {
    //播放一次音乐
    /*mciSendString(L"play mus_xpart_a.wav", 0, NULL, NULL);
    _getch();*/

    //播放3秒后结束 3秒后再次播放
    /*mciSendString(L"play mus_xpart_a.wav", 0, NULL, NULL);
    Sleep(3000);
    mciSendString(L"stop mus_xpart_a.wav", 0, NULL, NULL);
    Sleep(3000);
    mciSendString(L"play mus_xpart_a.wav", 0, NULL, NULL);
    _getch();
    */

    //取别名 注意和上面的区别: 第二次play是接着上一次结束点继续 而不是重新播放
    /*mciSendString(L"open mus_xpart_a.wav alias BGM1", 0, NULL, NULL);
    mciSendString(L"play BGM1", 0, NULL, NULL);
    Sleep(3000);
    mciSendString(L"stop BGM1", 0, NULL, NULL);
    Sleep(3000);
    mciSendString(L"play BGM1", 0, NULL, NULL);
    _getch();*/

    //设置音量大小
    /*mciSendString(L"open mus_xpart_a.wav alias BGM1 type mpegvideo", 0, NULL, NULL);
    mciSendString(L"play BGM1", 0, NULL, NULL);
    Sleep(3000);
    mciSendString(L"setaudio BGM1 volume to 0111", 0, NULL, NULL);
    _getch();*/

    //循环播放音乐
    /*mciSendString(L"open mus_xpart_a.wav alias BGM1 type mpegvideo", 0, NULL, NULL);
    mciSendString(L"play BGM1 repeat", 0, NULL, NULL);
    _getch();*/
}
```

#### 使用技巧

```C++
#include<conio.h>
#include<windows.h>
#include<Mmsystem.h>
#pragma comment(lib,"winmm.lib")

#define music_background 0
#define music_up 1
#define music_down 2
#define music_title 3

//音乐别名和路径
const wchar_t musicPath[4][2][128] = {
    L"background",  L"./mus_xpart_a.wav",
    L"up",        L"./music/up.wav",
    L"down",       L"./music/down.wav",
    L"title",       L"./music/title.wav"
};


/*
    播放指定音乐
    参数:
        choose: 选择的音乐
        isRepeat: 是否循环播放
            1 循环播放
            0 单次播放
*/
void playMusic(int choose, int isRepeat) {
    wchar_t cmd[MAX_PATH];
    wsprintf(cmd, L"open %s alias %s type mpegvideo", musicPath[choose][1], musicPath[choose][0]);
    mciSendString(cmd, 0, NULL, NULL);
    wsprintf(cmd, isRepeat ? L"play %s repeat from 0" : L"play %s from 0", musicPath[choose][0]);
    mciSendString(cmd, NULL, 0, NULL);
    return;
};

/*
    继续指定音乐
    参数:
        choose: 选择的音乐
        isRepeat: 是否循环播放
            1 循环播放
            0 单次播放
    返回值:
        调用是否成功
        1 播放成功
        0 播放失败
*/
void resumeMusic(int choose, int isRepeat) {
    wchar_t cmd[MAX_PATH];
    wsprintf(cmd, isRepeat ? L"play %s repeat" : L"play %s", musicPath[choose][0]);
    mciSendString(cmd, NULL, 0, NULL);
    return;
};


/*
        暂停播放指定音乐
        参数:
                choose: 选择的音乐
*/
void pauseMusic(int choose) {
    wchar_t cmd[MAX_PATH];
    wsprintf(cmd, L"pause %s", musicPath[choose][0]);
    mciSendString(cmd, NULL, 0, NULL);
    return;
}

/*
        停止播放指定音乐
        参数:
                choose: 选择的音乐
*/
void stopMusic(int choose) {
    wchar_t cmd[MAX_PATH];
    wsprintf(cmd, L"close %s", musicPath[choose][0]);
    mciSendString(cmd, NULL, 0, NULL);
    return;
}

/*
        设置指定音乐的音量
        参数:
                choose: 选择的音乐
                volume: 音量大小(0~1000)
*/
void setVolume(int choose, int volume) {
    wchar_t cmd[MAX_PATH];
    wsprintf(cmd, L"setaudio %s volume to %d", musicPath[choose][0], volume);
    mciSendString(cmd, NULL, 0, NULL);
    return;
}



int main() {
    playMusic(music_background, 1);
    _getch();
    return 0;
}
```

## (异步操作)如何在不影响定时执行的情况下, 进行输入操作

### 使用场景: 

​                如贪吃蛇, 俄罗斯方块这类  自动操作+用户输入的游戏

### 涉及函数: 

#### int _kbhit(); 

​        函数作用: 判断用户是否有输入(缓冲区是否有值)

​        返回值:

​                0: 表示用户没有输入(缓冲区没有值)

​                非0: 表示用户有输入内容(缓冲区有值)

​        头文件: #include<conio.h>

### 使用案例

```C++
int count = 1;
char input;
while (1) {
    count++; //计数器
    Sleep(100);
    //每五次循环执行一次这里的操作
    if (count == 5) {
        // 每500毫秒打印一次---
        printf("---\n");
        count = 1; //初始化计数器
    }
    //当用户有输入时 执行这里的操作
    if (_kbhit()) { 
        //如果输入的是esc  结束循环,   否则打印输入的内容
        input = _getch();
        if (input == 27) break;
        printf("%c", input);
    }
}
```

​
