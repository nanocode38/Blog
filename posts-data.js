window.__BLOG_DATA__ = {
  "posts": [
    {
      "title": "Python不优雅之处",
      "date": "2026-07-22",
      "category": "IT",
      "category_path": "IT",
      "tags": [
        "Python",
        "编程",
        "计算机",
        "IT"
      ],
      "summary": "Python发烧友眼中的Python也并非是完美的，它也有许多不优雅之处。",
      "content": "<h1>Python不优雅之处</h1>\n<p>\n作为一名Python发烧友，Python自然是最喜欢的语言了，也是(我心中)天底下最好的语言，我常说她万分优雅简洁，被其句法所惊叹，惊叹Guido能在句法上做出一定妥协，让使用者如沐春风。可所谓\"金无足赤，人无完人\"，Python不优雅的地方也有不少。今天咱们聊聊Python那些不优雅的地方。由于历史遗留或各式各样的问题，这些或许无法改进，但我还是得提一下。 \n</p>\n<h2>1.命名(介意指数: ∞)</h2>\n<p>\n俗话说，编程界有两大难题:缓存失败和命名。Python(尤其是标准库)命名可谓十分混乱(我正看着你呢，<code>collections.defaultdict</code>和<code>collections.OrderDict</code>!) 函数,类和实例交替使用大驼峰小驼峰和全小写及蛇形命名法。PEP-8指出，类名使用大驼峰，变量函数使用蛇形去哪儿了? 使用起来非常不舒服。<code>collections</code>模块就包含了三四种命名法!! \n</p>\n<p>\n我自然知道那是历史遗留性问题和技术债务,难以偿还，但这令Python与其简洁优雅背道而驰，让人深感厌恶且不可捉摸(如同JavaScript中的<code>this</code>)。有些甚至与PEP-8相反，(我记得有特殊用意，可正如Python之禅所说，<strong>特殊情况没有特殊到打破规则的地步。不过实用性胜于纯粹性</strong>。统一命名是挺纯粹的，但也挺实用的吧)，比如<code>bool</code>它的两个实例叫<code>True</code>和<code>False</code>，还有省略号实例。 \n</p>\n<p>\n以我的风格，自然还有更激进的观点(当然碍于无法与整个Python界，尤其是PEP-8抗衡，无法实现)。我认为类与函数应采用同一种命名方式，也就是不区分类与函数。Python中的类与函数本就没有区别，因为没有<code>new</code>关键字, 创建实例就如同调用函数。光从<code>object = Obj()</code>看不出<code>object</code>究竟是类还是名称不规范的工厂函数。但事实上Python本就不该区分两者。在没有<code>new</code>的Python中它们本就是一体的，为何硬要用一个名字来区分呢? \n</p>\n<p>\n<code>unittest</code>作为标准库中元老级的存在, 也同样令人厌恶, 主要来源于对Java的厌恶。<code>unittest</code>本就源于Java的<code>JUnit</code>, 因此许多设计均与Java类似，比如强制使用面向对象(继承自TestCase采用小驼峰...)，Python本就与Java势不两立,竟还从Java那学习。理念不同但强制融合她们两个, 会让用户的使用体验非常糟糕。 \n</p>\n<p>\n我自然知道许多问题，Python的贡献者们早就咬牙切齿想改了，可碍于历史包袱,只好受着.但想想其他语言所欠下的庞大技术债务, 想想C中令人作呕的内存访问，指针和内存泄露, 汇编中处处<code>goto</code>语句的意大利面式代码, C++中滥用的运算符重载和多重继承, Lisp中那十几层的嵌套括号, JavaScript中变幻莫测的<code>this</code>, 还有Java中人不像人鬼不像鬼的，既要又要的设计。我还是庆幸自己活在有垃圾回收, 没有<code>goto</code>, 有限制重载, 有大量语法糖, 有难看但实用的参数<code>self</code>, 有优雅设计的Python中。 \n</p>\n<h2>2.仁慈的独裁者Guido(介意指数:★★★★☆)</h2>\n<p>\n<a href=\"https://gvanrossum.github.io/\">Guido van Rossum</a>(<a href=\"https://gvanrossum.github.io/\">吉多·范罗苏姆</a>),  Python的创建者，被中国Python开发者亲切地称为\"<em>龟叔</em>\"的<em>仁慈独裁者</em>，的确是Python中的风云人物、领袖人物。他对Python的贡献无人可敌，几乎一人撑起了Python的半片天空，可人无完人，他对Python的设计还是有些地方违背了他所奉行的理念。 \n</p>\n<p>\nPython社区兼收并蓄，开放包容，是开源界里的璀璨明星，可所有的提案却由一个独裁者掌控，这种在这个崇尚民主共和的时代是不可被接受的...吗?Python社区接受了。显然这种制度正是Python迅速崛起的关键因素之一，可人总有生老病死, Guido也不例外，当年菲神不再刷新魔方记录时，魔方圈流传着一句\"菲神老了\"。我也想在Python社区里叹息一声，龟叔老了。 \n</p>\n<p>\n讨厌接受新事物便是衰老的第一表象。Guido对新关键字的态度十分强硬且严格。<code>async</code>和<code>await</code>关键字在多次被Guido驳回后才强勉强加入了Python3.5。至于引起Python圈强烈不满的<code>gen</code>和<code>then</code>不用说了Guido十分讨厌引入新关键字。 \n</p>\n<p>\n生成器与函数应该是两码事，它们间的关系还没有类与函数的关系近，藏在一个庞大函数中小小的<code>yield</code>关键字不足以提醒语义发生了重大变化。<code>yield from</code>更是一层败笔，这个语法糖引入的必要微乎其微，但却昭示着Python将走向关键字联合，而非组建新关键字。某种意义上这也是缺少语法糖(Lisp如此强大的语言就死在缺乏语法糖上, 不然我相信她的地位将高于Python)。恐怕有一天我得苦苦思索<code>yield from lambda as</code>是什么意思。 \n</p>\n<p>\n在<code>for</code>, <code>while</code>等语句中的<code>else</code>子块也不太合适。<code>else</code>本指若不做这个就做那个，但<code>for</code>和<code>while</code>中的<code>else</code>指做完这个然后做那个。用<code>then</code>一定会更符合语义。事实上<code>for</code>, <code>while</code>中的<code>else</code>子块，这个语法糖并没有必要添加, 许多Python开发者甚至都不知道此功能。不过<code>try</code>块中的<code>else</code>块是个例外，不过还是觉得用<code>try</code>与<code>then</code>更合适。 \n</p>\n<p>\n俗话说，有人的地方就有江湖，有江湖就有是非恩怨。Python社区平静的日子持续到2018年7月，当时龟叔签署了一份编号为572的Python改进提案（即<a href=\"https://peps.python.org/pep-0572/\">PEP-572</a>, 关于引入海象运算符<code>:= </code>的），却有持不同意见的核心开发者在社交平台上说了一些伤害龟叔的话，令龟叔心灰意冷萌生退意，随即宣布辞任社区所谓的仁慈的独裁者(BDFL)，专心做一名Python社区的核心开发者。关于更多Guido退位的消息可见<a href=\"https://www.sohu.com/a/241299085_473283\">https://www.sohu.com/a/241299085_473283</a>。这给Python社区带来巨大轰动, 谁也不知道Python何去何从, 每一个天生自卑敏感的Python开发者都为此感到焦虑和不安。我对Guido退位理应支持, 但是我仍然感到或许我们都存在一些问题。 \n</p>\n<p>\n事实证明, Python的发展在Guido退位后, 仍然在继续, 而且正朝着更好的方向发展。Python并未止步不前, 而是积极以更加开放的方式发展。Python3.15甚至引入了不可变字典, 这使得<code>namedtuple</code>面临失业。可我认为就该这样, 作为远古时代的<code>namedtuple</code>是该退休了。它的性能强悍但实现不优雅(使用了<code>exec()</code>), 是时候有更好的替代品了。 \n</p>\n<p>\n总之, Python独裁时代早已过去, 祝愿Python社区能继续包容, 开源的发展。 \n</p>\n<h2>3.缺少那么点限制, 又多了那么多限制(介意指数: ★★★☆☆)</h2>\n<p>\n没错，Python的理念就是\"<em>我们都是成年人</em>\"，可有些东西的限制还是有点少.如果所有开发者都如此成熟的话，运算符重载就不会祸害那么多人了。既然Guido认为没有必要加入goto也不应该创建运算符就不应该加入常量和私有属性吗？哪怕通过标准库引入也可以啊。比如: \n<pre><code class=\"language-python\">\n&gt;&gt;&gt; SPAM = constant.Const(100)\n&gt;&gt;&gt; class Egg:\n...     def __init__(self, spam):\n...         self.private_attr = private.PrivateAttribute(spam)\n...\n&gt;&gt;&gt; egg = Egg(SPAM)\n&gt;&gt;&gt; egg.private_attr\nTraceback (most recent call last):\n...\nPrivateAttributeError: Attribute 'private_attr' is private\n&gt;&gt;&gt; SPAM = 100\nTraceback (most recent call last):\n...\nConstantError: Constant 'SPAM' is immutable\n</code></pre>\n<code>goto</code>则是多了限制的表现，既然Python理念是我们都是成年人，那不应该加入goto但是禁止使用吗? Java希望通过自己的强制手段，使程序员的句法规范。他们口口声声说拒绝goto拒绝goto，却仍然能在Java关键字表中找到<code>goto</code>。 Python和Java果然是势不两立，但却都做反了。 \n</p>\n<p>\nPython没有<code>goto</code>也能够祸害到一些人，有些人把异常当作流程控制作为<code>goto</code>使用: \n<pre><code class=\"language-python\">\n class BreakAllLoops(BaseException): pass\n try:\n    for ...:\n        for ...:\n            for ...:\n                if ...: # 跳出所有循环\n                    raise BreakAllLoops\n\nexcept BreakAllLoops:\n    pass\n</code></pre>\n这不如goto来的清晰优雅: \n<pre><code class=\"language-python\">\n class BreakAllLoops(BaseException): pass\n try:\n    for ...:\n        for ...:\n            for ...:\n                if ...: # 跳出所有循环\n                    goto break_flag\nbreak_flag:\n    ...\n</code></pre>\n当然, 这里最佳解决方案是引入Java中带标签的<code>break</code>句法，但Python没有。 \n</p>\n<h2>4.命名空间(介意指数: ★★★☆☆)</h2>\n<p>\nPython中的模块会自动创建命名空间，这很好。可Python中并没有显式的命名空间，你当然可以用class和静态方法来创建命名空间，但这并不像命名空间。而且无法import *或者使用C++中的using namespace来应用。我曾在PyHelper写过一个<code>Namespace</code>类，放在一个叫做<code>namespace</code>的模块里。主要逻辑是为了继承中的类所有方法打上静态方法的装饰器，同时禁止创建实例。它有一个<code>using()</code>方法和十分丑陋。它通过修改当前作用域的<code>__dict__</code>和<code>local()</code>，实现将变量动态加载到上层空间。这样的元编程丑陋而晦涩，可却是我能想到的唯一办法。 \n</p>\n<p>\nPython之禅的最后一句说，命名空间是一个绝妙的东西，可以多用。但Python却并没有践行，只有模块。 \n</p>\n<p>\n这就是我对Python不优雅之处的一些论述。但是总体上说Python真的是一个很优雅的语言，只是有一些小的问题。这些问题或许日后会解决, 或许永远无法解决(因为历史遗留问题), 亦或者只是我个人的偏执和片面, 而不是Python本身的问题。反正以上内容都是我个人的思考所写, 不同意见还指望大家理解和包容。再见! \n</p>",
      "filename": "2026-07-22-Python不优雅之处.md"
    },
    {
      "title": "Hello World - 我的博客上线了",
      "date": "2026-07-20",
      "category": "",
      "category_path": "",
      "tags": [
        "生活",
        "博客",
        "开始"
      ],
      "summary": "经过一段时间的开发，我的个人博客终于上线了！这里将记录我的写作之旅。",
      "content": "<h1>Hello World!</h1>\n<p>\n欢迎来到nanocode38的个人博客！这是我在这个小角落里写的第一篇文章。 \n</p>\n<h2>关于这个博客</h2>\n<p>\n这个博客是我使用Trae AI开发的, 因为不太会写HTML之类的。不得不说, AI技术实在太强大了, 有时我都会怀疑自己写代码的意义。 \n这篇博客是一个开始, 我会继续更新我的写作之旅。未来将进入一个快速更新期, 因为我有非常多的博客没有写到网上, 在我的作文本里, 我将尽快把它发布到这个个博客上。 \n这篇博客也是一个测试博客, 用于测试我所搭建的网站是否符合我的要求。 \n好了, 就这样吧 \n</p>",
      "filename": "2026-07-20-hello-world.md"
    }
  ],
  "categories": [
    {
      "name": "IT",
      "path": "IT",
      "children": []
    }
  ],
  "generated_at": "2026-07-22T10:48:43.653333",
  "total": 2
};