import { Button } from "../Button/Button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./Card";

export const Basic = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Mobile redesign</CardTitle>
      <CardDescription>Updated 3&nbsp;minutes ago</CardDescription>
    </CardHeader>
    <CardContent>Three tasks in progress, due this Friday.</CardContent>
  </Card>
);

export const WithFooter = () => (
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Project settings</CardTitle>
      <CardDescription>Changes apply immediately.</CardDescription>
    </CardHeader>
    <CardContent>Members, notifications, and permissions.</CardContent>
    <CardFooter>
      <Button variant="tonal" size="sm">
        View
      </Button>
      <Button variant="text" size="sm">
        Cancel
      </Button>
    </CardFooter>
  </Card>
);
