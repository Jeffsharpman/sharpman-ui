// import EditProfile from "./components/EditProfile";
// import Faq from "./components/Faq"
import Product from "./components/Product";
import { Avatar, AvatarImage, AvatarFallback } from "./components/ui/avatar";
// import { Button } from "./components/ui/button";
// import { Mail, ArrowRight, Trash2 } from "lucide-react";
// import { CarouselPage } from "./components/CarouselPage";
// import BarChart from "./components/BarChart";
// import { Slider } from "./components/ui/slider";
// import { Toggle } from "./components/ui/toggle";
// import { Bookmark } from "lucide-react";

const App = () => {
  return (
    <div>
      <Avatar>
        <AvatarImage
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=60"
          alt="User Profile"
        />
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>

      {/* <div className="flex flex-wrap items-center gap-4">
        <Button loading loadingText="Saving Changes...">
          Save
        </Button>
        <Button leftIcon={<Mail />}>Send Mail</Button>
        <Button variant="outline" rightIcon={<ArrowRight />}>
          Continue
        </Button>
        <Button variant="destructive" size="icon" aria-label="Delete Item">
          <Trash2 />
        </Button>
      </div> */}
      {/* <Faq /> */}
      <Product />
      {/* <CarouselPage /> */}
      {/* <BarChart /> */}
      {/* <EditProfile /> */}
    </div>
  );
};

export default App;
