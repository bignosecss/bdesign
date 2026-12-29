import { Button } from "../Button/Button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./Card";

export const Basic = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>移动端改版</CardTitle>
      <CardDescription>最近更新 3&nbsp;分钟前</CardDescription>
    </CardHeader>
    <CardContent>三个进行中的任务，预计本周五完成。</CardContent>
  </Card>
);

export const WithFooter = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>项目设置</CardTitle>
      <CardDescription>修改后立即生效。</CardDescription>
    </CardHeader>
    <CardContent>成员、通知与权限。</CardContent>
    <CardFooter>
      <Button variant="tonal" size="sm">
        查看
      </Button>
      <Button variant="text" size="sm">
        取消
      </Button>
    </CardFooter>
  </Card>
);
