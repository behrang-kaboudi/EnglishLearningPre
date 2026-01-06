let a = 5;
console.log("tsssss", a);
const user = {
    id: 1,
    name: "John Doe",
};
console.log("User:", user);
// اضافه کردن enum برای اینکه Node.js نتواند مستقیماً اجرا کند
var Status;
(function (Status) {
    Status["Active"] = "active";
    Status["Inactive"] = "inactive";
})(Status || (Status = {}));
const status = Status.Active;
console.log("Status:", status);
export { Status };
//# sourceMappingURL=test1.mjs.map