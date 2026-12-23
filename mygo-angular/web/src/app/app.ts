import { Component, signal, ChangeDetectionStrategy } from "@angular/core";
import { Axon } from "axon-gui";

@Component({
  selector: "app-root",
  imports: [],
  templateUrl: "./app.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./app.css",
})
export class App {
  protected readonly info = signal("");

  protected async callGo(): Promise<void> {
    // JS → Go：函数名就是 Go 控制器里的方法名，参数直接摊开传。
    this.info.set(String(await Axon.Greeter.greet("Axon")));
  }
}
