// 模板应用：控制器写在应用侧，窗口与通道由 axon-mygo-host 提供。
package main

import (
	"fmt"
	"os"

	axonmygo "github.com/AxonGUI/Axon/hosts/go/mygo"
	"github.com/egoist/mygo"
)

type Greeter struct{}

// Greet 说你好。
func (g *Greeter) Greet(name string) string {
	return fmt.Sprintf("你好，%s！这句话来自 Go。", name)
}

// Add 返回两数之和。
func (g *Greeter) Add(a, b int) int { return a + b }

func main() {
	host, err := axonmygo.New(axonmygo.WebRootFromEnv("../web/dist/browser"), &Greeter{})
	if err != nil {
		fmt.Fprintf(os.Stderr, "Axon MyGo 宿主启动失败: %v\n", err)
		os.Exit(1)
	}
	if err := host.JSInstall(); err != nil {
		fmt.Fprintf(os.Stderr, "JS 桥启动失败: %v\n", err)
		os.Exit(1)
	}
	page := axonmygo.DefaultPage()
	mygo.App.WhenReady(func() {
		host.OpenWindow(host.MainLabel(), mygo.WindowOptions{
			Title:  "Axon MyGo",
			URL:    page,
			Width:  900,
			Height: 600,
		})
	})
	if err := mygo.App.Run(); err != nil {
		fmt.Fprintf(os.Stderr, "Axon MyGo 运行失败: %v\n", err)
		os.Exit(1)
	}
}
