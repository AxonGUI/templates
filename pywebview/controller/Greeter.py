from axon import AxonController


@AxonController("MainView")
class Greeter:
    """JS 调用的控制器：第一个参数是「窗口名」，必须和 main.py 里开窗的名字一致。

    控制器名默认是类名（Greeter），所以页面里写 `Axon.Greeter.greet("pywebview")`。
    """

    def greet(self, name: str = "world") -> str:
        return f"你好，{name}！这句话来自 Python。"

    def add(self, a: int = 0, b: int = 0) -> int:
        return int(a) + int(b)
